from playwright.sync_api import expect

from pages import AdminOverviewPage, LoginPage
from components import Sidebar
from utils import random_id_number, unique_suffix

API_URL = "http://localhost:8000"


def _login_as_admin(page):
    """Log in as the admin user (user / userf2). A pure admin lands on
    /admin (RoleHome), not the counselor dashboard."""
    page.goto("/login")
    login = LoginPage(page)
    login.fill_username_tb("user")
    login.fill_password_tb("userf2")
    login.click_login_btn()
    AdminOverviewPage(page).root.wait_for()
    return page


def _login_as_counselor(page):
    page.goto("/login")
    login = LoginPage(page)
    login.fill_username_tb("counselor1")
    login.fill_password_tb("Test1234!")
    home = login.click_login_btn()
    home.header.wait_for()
    return page


def _mint_access_token(page) -> str:
    """The access token lives only in memory (never in storage), so API
    setup calls need a fresh one minted from the httpOnly refresh cookie."""
    return page.evaluate(
        f"""async () => {{
            const r = await fetch('{API_URL}/token/refresh/', {{ method: 'POST', credentials: 'include' }})
            const data = await r.json()
            return data.access
        }}"""
    )


def _api_create_student(page, access, full_name, id_number) -> tuple[int, int]:
    """Create a student directly via the API. school_year/class_level/
    class_number are required by the serializer for the enrollment created
    alongside the student — AddStudentModal's dropdowns default-select them,
    masking the requirement, so a direct API create must supply them too.
    Returns (student_id, school_id)."""
    student = page.evaluate(
        """async ({ apiUrl, access, fullName, idNumber }) => {
            const auth = { Authorization: `Bearer ${access}` }
            const years = await (await fetch(`${apiUrl}/schoolYears/`, {
                credentials: 'include', headers: auth,
            })).json()
            const activeYear = years.results.find(y => y.is_active)
            const levels = await (await fetch(`${apiUrl}/classLevels/`, {
                credentials: 'include', headers: auth,
            })).json()

            const resp = await fetch(`${apiUrl}/students/`, {
                method: 'POST', credentials: 'include',
                headers: { ...auth, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: fullName, id_number: idNumber,
                    school_year: activeYear.id, class_level: levels.results[0].id,
                    class_number: 1,
                }),
            })
            return resp.json()
        }""",
        {"apiUrl": API_URL, "access": access, "fullName": full_name, "idNumber": id_number},
    )
    return student["id"], student["school"]


def _api_create_event(page, access, student_id, title) -> int:
    event = page.evaluate(
        """async ({ apiUrl, access, studentId, title }) => {
            const resp = await fetch(`${apiUrl}/studentEvents/`, {
                method: 'POST', credentials: 'include',
                headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    student: studentId, event_type: 'meeting', title,
                    date: new Date().toISOString(),
                }),
            })
            return resp.json()
        }""",
        {"apiUrl": API_URL, "access": access, "studentId": student_id, "title": title},
    )
    return event["id"]


def _api_delete(page, access, resource, resource_id) -> None:
    page.evaluate(
        """async ({ apiUrl, access, resource, resourceId }) => {
            await fetch(`${apiUrl}/${resource}/${resourceId}/`, {
                method: 'DELETE', credentials: 'include',
                headers: { Authorization: `Bearer ${access}` },
            })
        }""",
        {"apiUrl": API_URL, "access": access, "resource": resource, "resourceId": resource_id},
    )


# ---------------------------------------------------------------------------
# AA-01 — Admin lands on /admin after login, not the counselor dashboard
# ---------------------------------------------------------------------------

def test_admin_lands_on_admin_after_login(page):
    _login_as_admin(page)
    assert page.url.rstrip("/").endswith("/admin")


# ---------------------------------------------------------------------------
# AA-02 — Admin navigating directly to a counselor route bounces to /admin
# and settles there (no ping-pong loop)
# ---------------------------------------------------------------------------

def test_admin_navigating_to_students_redirects_without_bounce(page):
    _login_as_admin(page)

    page.goto("http://localhost:5173/students")
    page.wait_for_load_state("networkidle")
    assert page.url.rstrip("/").endswith("/admin")

    # If CounselorRoute/AdminRoute/RoleHome ever disagreed, the URL would
    # keep bouncing; give it time to prove it has actually settled.
    page.wait_for_timeout(500)
    assert page.url.rstrip("/").endswith("/admin")


# ---------------------------------------------------------------------------
# AA-03 — Full round trip: counselor deletes a student, admin finds it in
# the archive, cancel leaves it archived, confirm restores it, counselor
# sees it again
# ---------------------------------------------------------------------------

def test_full_restore_round_trip(page):
    _login_as_counselor(page)
    name = f"ארכיון עגול {unique_suffix()}"

    students = Sidebar(page).navigate_to_students()
    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    card = students.get_card_with_name(name)
    confirm = card.delete()
    confirm.confirm()

    Sidebar(page).logout()

    _login_as_admin(page)
    archive = Sidebar(page).navigate_to_admin_archive()
    archive.root.wait_for()

    row = archive.find_row_by_label(name)
    row.wait_for()
    entity_id = archive.row_id_from_testid(row)

    # Cancel leaves the row archived.
    restore_modal = archive.open_restore_confirm("students", entity_id)
    restore_modal.root.wait_for()
    restore_modal.cancel()
    restore_modal.root.wait_for(state="detached")
    expect(archive.get_row("students", entity_id)).to_have_count(1)

    # Confirm restores it — the row's removal follows an async refetch, so
    # assert with auto-retry rather than a single point-in-time count().
    restore_modal = archive.open_restore_confirm("students", entity_id)
    restore_modal.root.wait_for()
    restore_modal.confirm()
    expect(archive.get_row("students", entity_id)).to_have_count(0)

    Sidebar(page).logout()
    _login_as_counselor(page)
    students = Sidebar(page).navigate_to_students()
    students.search(name)
    expect(students.get_card_with_name(name).root_locator).to_be_visible()


# ---------------------------------------------------------------------------
# AA-04 — Integrity check: restoring a child whose parent is still deleted
# is blocked; restoring the parent first unblocks it
# ---------------------------------------------------------------------------

def test_integrity_blocks_restore_until_parent_restored(page):
    _login_as_counselor(page)
    access = _mint_access_token(page)

    name = f"שלמות ארכיון {unique_suffix()}"
    student_id, _ = _api_create_student(page, access, name, random_id_number())
    event_id = _api_create_event(page, access, student_id, "פגישת בדיקה")

    _api_delete(page, access, "studentEvents", event_id)
    _api_delete(page, access, "students", student_id)

    Sidebar(page).logout()
    _login_as_admin(page)
    archive = Sidebar(page).navigate_to_admin_archive()
    archive.root.wait_for()

    archive.switch_to_tab("studentEvents")
    event_label = f"{name} - meeting"
    row = archive.find_row_by_label(event_label)
    row.wait_for()

    restore_btn = archive.get_restore_btn("studentEvents", event_id)
    expect(restore_btn).to_be_disabled()
    expect(row.get_by_text("יש לשחזר קודם את התלמיד המקושר")).to_have_count(1)

    archive.switch_to_tab("students")
    student_row = archive.find_row_by_label(name)
    student_row.wait_for()
    restore_modal = archive.open_restore_confirm("students", student_id)
    restore_modal.root.wait_for()
    restore_modal.confirm()

    archive.switch_to_tab("studentEvents")
    row = archive.find_row_by_label(event_label)
    row.wait_for()
    restore_btn = archive.get_restore_btn("studentEvents", event_id)
    expect(restore_btn).to_be_enabled()

    restore_modal = archive.open_restore_confirm("studentEvents", event_id)
    restore_modal.root.wait_for()
    restore_modal.confirm()
    expect(archive.get_row("studentEvents", event_id)).to_have_count(0)


# ---------------------------------------------------------------------------
# AA-05 — Cross-school filtering: an unrelated school's filter hides the
# row; the owning school and "all schools" both show it
# ---------------------------------------------------------------------------

def test_cross_school_filtering(page):
    _login_as_counselor(page)
    access = _mint_access_token(page)

    name = f"בדיקת בית ספר {unique_suffix()}"
    student_id, own_school_id = _api_create_student(page, access, name, random_id_number())
    _api_delete(page, access, "students", student_id)

    Sidebar(page).logout()
    _login_as_admin(page)

    schools_page = Sidebar(page).navigate_to_admin_schools()
    page.wait_for_load_state("networkidle")
    other_school_name = f"בית ספר אחר {unique_suffix()}"
    code = "555" + unique_suffix()[:3]
    school_modal = schools_page.open_add_modal()
    school_modal.root.wait_for()
    school_modal.fill(other_school_name, code)
    school_modal.submit()
    page.wait_for_load_state("networkidle")

    archive = Sidebar(page).navigate_to_admin_archive()
    archive.root.wait_for()

    archive.select_school("כל בתי הספר")
    row = archive.find_row_by_label(name)
    row.wait_for()

    # Select by id, not label — school names aren't guaranteed unique across
    # a long-lived dev database, and a label match would silently resolve to
    # the wrong <option> if another school shares the same name.
    archive.select_school_by_id(own_school_id)
    expect(archive.find_row_by_label(name)).to_have_count(1)

    archive.select_school(other_school_name)
    expect(archive.find_row_by_label(name)).to_have_count(0)
