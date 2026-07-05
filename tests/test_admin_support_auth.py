from playwright.sync_api import expect

from pages import AdminOverviewPage, LoginPage
from components import Sidebar
from modals.admin_counselor_modal import AdminCounselorModal
from utils import unique_suffix


def _login_as_admin(page):
    """Log in as the admin user (user / userf2) and return the page.

    A pure admin lands on /admin (RoleHome), not the counselor dashboard —
    wait on AdminOverviewPage rather than HomePage's header.
    """
    page.goto("/login")
    login = LoginPage(page)
    login.fill_username_tb("user")
    login.fill_password_tb("userf2")
    login.click_login_btn()
    AdminOverviewPage(page).root.wait_for()
    return page


# ---------------------------------------------------------------------------
# AS-01 — Non-admin is redirected away from admin routes
# ---------------------------------------------------------------------------

def test_non_admin_redirected_from_admin_route(logged_in_page):
    logged_in_page.goto("http://localhost:5173/admin/schools")
    logged_in_page.wait_for_load_state("networkidle")
    assert "/admin" not in logged_in_page.url


# ---------------------------------------------------------------------------
# AS-02 — Admin creates a school; duplicate institution code is rejected
# ---------------------------------------------------------------------------

def test_admin_create_school_duplicate_institution_code_rejected(page):
    _login_as_admin(page)
    schools_page = Sidebar(page).navigate_to_admin_schools()
    page.wait_for_load_state("networkidle")

    code = "999" + unique_suffix()[:3]
    name1 = f"בית ספר א {unique_suffix()}"
    modal = schools_page.open_add_modal()
    modal.root.wait_for()
    modal.fill(name1, code, address="רחוב הבדיקה 1")
    modal.submit()
    page.wait_for_load_state("networkidle")

    # networkidle only guarantees the refetch request finished, not that React
    # has committed the new row yet — poll instead of a one-shot count check.
    expect(schools_page.root.get_by_text(code)).to_be_visible()

    name2 = f"בית ספר ב {unique_suffix()}"
    modal2 = schools_page.open_add_modal()
    modal2.root.wait_for()
    modal2.fill(name2, code, address="רחוב הבדיקה 2")
    modal2.submit_expecting_error()
    page.wait_for_load_state("networkidle")

    assert modal2.is_open()
    error = modal2.get_institution_code_error()
    assert "קוד מוסד כבר קיים" in error


# ---------------------------------------------------------------------------
# AS-03 — Admin creates a counselor; new counselor can log in
# ---------------------------------------------------------------------------

def test_admin_create_counselor_new_counselor_can_login(page):
    _login_as_admin(page)
    counselors_page = Sidebar(page).navigate_to_admin_counselors()
    page.wait_for_load_state("networkidle")

    suffix = unique_suffix()
    username = f"testcounselor{suffix}"
    full_name = f"יועץ בדיקה {suffix}"

    modal = counselors_page.open_add_modal()
    modal.root.wait_for()
    modal.fill_create(username, full_name, "Test1234!", school_index=1)
    modal.submit()
    page.wait_for_load_state("networkidle")

    # Same as the schools-page check above: poll for the row instead of a
    # one-shot count check right after networkidle.
    expect(counselors_page.root.get_by_text(username)).to_be_visible()

    login_page = Sidebar(page).logout()
    login_page.login_btn.wait_for()

    login_page.fill_username_tb(username)
    login_page.fill_password_tb("Test1234!")
    home = login_page.click_login_btn()
    home.header.wait_for()

    assert "/login" not in page.url


# ---------------------------------------------------------------------------
# AS-04 — Admin resets a counselor's password
# ---------------------------------------------------------------------------

def test_admin_reset_counselor_password(page):
    _login_as_admin(page)
    counselors_page = Sidebar(page).navigate_to_admin_counselors()
    page.wait_for_load_state("networkidle")

    suffix = unique_suffix()
    username = f"resettest{suffix}"
    full_name = f"איפוס סיסמה {suffix}"

    modal = counselors_page.open_add_modal()
    modal.root.wait_for()
    modal.fill_create(username, full_name, "Test1234!", school_index=1)
    modal.submit()
    page.wait_for_load_state("networkidle")

    row = counselors_page.find_row_by_username(username)
    row.wait_for()
    edit_btn = row.get_by_role("button").filter(has_text="עריכה").first
    if edit_btn.count() == 0:
        row.get_by_test_id("admin-counselor-edit-btn").click()
    else:
        edit_btn.click()

    page.wait_for_load_state("networkidle")

    edit_modal = AdminCounselorModal(page)
    edit_modal.root.wait_for()
    edit_modal.open_reset_password_section()
    edit_modal.reset_password("NewPass5678!")
    page.wait_for_load_state("networkidle")

    # Resetting a password doesn't close the edit modal (by design, so you can
    # keep editing) — its backdrop still covers the sidebar, so close it
    # explicitly before trying to log out.
    edit_modal.cancel()

    login_page = Sidebar(page).logout()
    login_page.login_btn.wait_for()

    login_page.fill_username_tb(username)
    login_page.fill_password_tb("Test1234!")
    login_page.click_login_btn()

    # Same networkidle race as elsewhere in this file: it can resolve before
    # the login POST even starts, so poll for the error instead of a one-shot
    # count check.
    expect(login_page.login_error_msg).to_be_visible()

    login_page.fill_username_tb(username)
    login_page.fill_password_tb("NewPass5678!")
    home = login_page.click_login_btn()
    home.header.wait_for()

    assert "/login" not in page.url


# ---------------------------------------------------------------------------
# AS-05 — Admin activates a school year; previous year is deactivated
# ---------------------------------------------------------------------------

def test_admin_activate_school_year_deactivates_previous(page):
    _login_as_admin(page)
    years_page = Sidebar(page).navigate_to_admin_school_years()
    page.wait_for_load_state("networkidle")

    all_rows = years_page.get_all_year_rows()
    all_rows.first.wait_for()

    if all_rows.count() < 2:
        suffix = unique_suffix()
        modal = years_page.open_add_modal()
        modal.root.wait_for()
        modal.fill(f"שנה בדיקה {suffix}", is_active=False)
        modal.submit()
        page.wait_for_load_state("networkidle")

    active_row = years_page.get_active_year_row()
    active_row.wait_for()
    active_year_testid = active_row.get_attribute("data-testid")
    active_year_id = int(active_year_testid.replace("admin-school-year-row-", ""))

    all_rows = years_page.get_all_year_rows()
    count = all_rows.count()
    second_year_id = None
    for i in range(count):
        row = all_rows.nth(i)
        tid = row.get_attribute("data-testid")
        row_id = int(tid.replace("admin-school-year-row-", ""))
        if row_id != active_year_id:
            second_year_id = row_id
            break

    assert second_year_id is not None, "Could not find a second school year to activate"

    edit_modal = years_page.open_edit_modal(second_year_id)
    edit_modal.root.wait_for()
    edit_modal.set_active(True)
    edit_modal.submit()

    # The activation PATCH + list refetch happen asynchronously after the
    # click, so poll for the badge text rather than a one-shot check right
    # after networkidle (which can resolve before the request even starts).
    newly_active_row = years_page.get_year_row(second_year_id)
    expect(newly_active_row.get_by_text("פעיל", exact=True)).to_be_visible()

    previously_active_row = years_page.get_year_row(active_year_id)
    expect(previously_active_row.get_by_text("לא פעיל", exact=True)).to_be_visible()


# ---------------------------------------------------------------------------
# AS-06 — Counselor submits a support request successfully
# ---------------------------------------------------------------------------

def test_counselor_submit_support_request(logged_in_page):
    modal = Sidebar(logged_in_page).open_support_modal()
    modal.root.wait_for()

    modal.fill("בעיה בהכנסת תלמיד", "אני מנסה להוסיף תלמיד אבל מופיעה שגיאה")
    modal.submit()

    success = logged_in_page.get_by_text("פנייתך נשלחה בהצלחה")
    success.wait_for(timeout=5000)
    assert success.count() > 0

    if modal.is_open():
        assert modal.subject_value() == ""
    else:
        assert not modal.is_open()


# ---------------------------------------------------------------------------
# AS-07 — Admin sees the submitted support request
# ---------------------------------------------------------------------------

def test_admin_sees_submitted_support_request(page):
    page.goto("/login")
    login = LoginPage(page)
    login.fill_username_tb("counselor1")
    login.fill_password_tb("Test1234!")
    home = login.click_login_btn()
    home.header.wait_for()

    modal = Sidebar(page).open_support_modal()
    modal.root.wait_for()
    subject = f"בעיה בהכנסת תלמיד {unique_suffix()}"
    modal.fill(subject, "אני מנסה להוסיף תלמיד אבל מופיעה שגיאה")
    modal.submit()
    page.wait_for_load_state("networkidle")

    login_page = Sidebar(page).logout()
    login_page.login_btn.wait_for()

    _login_as_admin(page)
    support_page = Sidebar(page).navigate_to_admin_support()
    page.wait_for_load_state("networkidle")

    row = support_page.find_row_by_subject(subject)
    row.wait_for()
    assert row.count() > 0
    assert row.get_by_text("פתוח").count() > 0


# ---------------------------------------------------------------------------
# AS-08 — Admin resolves a support request; status changes to "טופל"
# ---------------------------------------------------------------------------

def test_admin_resolve_support_request(page):
    page.goto("/login")
    login = LoginPage(page)
    login.fill_username_tb("counselor1")
    login.fill_password_tb("Test1234!")
    home = login.click_login_btn()
    home.header.wait_for()

    modal = Sidebar(page).open_support_modal()
    modal.root.wait_for()
    subject = f"פנייה לטיפול {unique_suffix()}"
    modal.fill(subject, "תוכן הפנייה לסגירה")
    modal.submit()
    page.wait_for_load_state("networkidle")

    login_page = Sidebar(page).logout()
    login_page.login_btn.wait_for()

    _login_as_admin(page)
    support_page = Sidebar(page).navigate_to_admin_support()
    page.wait_for_load_state("networkidle")

    row = support_page.find_row_by_subject(subject)
    row.wait_for()

    testid = row.get_attribute("data-testid")
    request_id = int(testid.replace("admin-support-row-", ""))

    support_page.resolve_request(request_id)
    page.wait_for_load_state("networkidle")

    # The default tab is "open"; a resolved request drops out of that filter,
    # so switch to "all" to find it again.
    support_page.switch_to_tab("all")

    resolved_row = support_page.find_row_by_subject(subject)
    resolved_row.wait_for()

    # Same networkidle race as elsewhere in this file: the resolve POST + list
    # refetch can settle network-wise before React commits the new status badge,
    # so poll for the badge text instead of a one-shot count check.
    expect(resolved_row.get_by_text("טופל")).to_be_visible()


# ---------------------------------------------------------------------------
# AS-09 — Session survives a reload via silent cookie refresh
# (the access token lives only in memory, so a reload forces the refresh path)
# ---------------------------------------------------------------------------

def test_session_survives_reload_via_silent_refresh(logged_in_page):
    logged_in_page.goto("http://localhost:5173/students")
    # goto() is itself a full navigation that needs a silent refresh (the
    # in-memory access token doesn't survive it) — let that settle before
    # reloading, otherwise the reload can abort the refresh request client-side
    # after the server has already rotated the one-time-use refresh cookie,
    # leaving the browser with a stale cookie and no way back in.
    logged_in_page.wait_for_load_state("networkidle")
    logged_in_page.reload()
    logged_in_page.wait_for_load_state("networkidle")

    assert "/login" not in logged_in_page.url


# ---------------------------------------------------------------------------
# AS-10 — Without the refresh cookie the app lands on login, and tokens are
# never present in web storage
# ---------------------------------------------------------------------------

def test_missing_refresh_cookie_redirects_to_login(logged_in_page):
    # No cookie + in-memory-only access token → reload leaves no session at all
    logged_in_page.context.clear_cookies()

    logged_in_page.goto("http://localhost:5173/students")
    logged_in_page.wait_for_load_state("networkidle")

    assert "/login" in logged_in_page.url

    login_btn = logged_in_page.get_by_role("button", name="כניסה")
    login_btn.wait_for(timeout=5000)
    assert login_btn.count() > 0


def test_tokens_never_stored_in_web_storage(logged_in_page):
    """XSS hardening: no token or user object may ever sit in localStorage."""
    for key in ("accessToken", "refreshToken", "user"):
        assert logged_in_page.evaluate(f"() => localStorage.getItem('{key}')") is None
        assert logged_in_page.evaluate(f"() => sessionStorage.getItem('{key}')") is None
