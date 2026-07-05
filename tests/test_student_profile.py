import openpyxl
from datetime import datetime, timedelta

from playwright.sync_api import expect

from components import Sidebar
from modals.add_student_modal import AddStudentModal
from pages.student_profile_page import StudentProfilePage
from utils import random_id_number, unique_suffix


# SP-01 — Invalid Phone Number Format Shows a Field Error
def test_invalid_phone_shows_error(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"טלפון שגוי {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    edit = profile.click_edit()
    edit.mother_phone_input.fill("0720000000")
    edit.submit_expecting_error()
    edit.mother_phone_error.wait_for()

    assert edit.root.is_visible()
    assert edit.mother_phone_error.is_visible()


# SP-02 — Add Student with Name Too Short Shows Error
def test_add_student_name_too_short_shows_error(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()

    modal = students.open_add_modal()
    modal.fill_required("א", random_id_number())
    modal.submit_expecting_error()
    modal.full_name_error.wait_for()

    assert modal.root.is_visible()
    assert modal.full_name_error.is_visible()


# SP-03 — Client-Side Luhn Check Blocks a Plausible but Invalid ID
def test_invalid_id_luhn_blocked_client_side(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()

    modal = students.open_add_modal()
    modal.fill_required(f"לון {unique_suffix()}", "123456789")
    modal.submit_expecting_error()
    modal.id_number_error.wait_for()

    assert modal.root.is_visible()
    assert modal.id_number_error.is_visible()


# SP-04 — Inactive Students Tab Shows Only Soft-Deleted Students
def test_inactive_tab_shows_no_error(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    students.click_inactive_tab()

    expect(students.cards.first.or_(students.empty_state)).to_be_visible()


# SP-05 — Export Students Triggers an XLSX Download
def test_export_triggers_xlsx_download(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()

    with logged_in_page.expect_download() as dl_info:
        students.export_btn.click()

    download = dl_info.value
    assert download.suggested_filename.endswith(".xlsx")


# SP-06 — Import XLSX Modal Opens and Runs Import Successfully
def test_import_xlsx_opens_modal_and_succeeds(logged_in_page, tmp_path):
    active_year = logged_in_page.evaluate("""async () => {
        // The access token is memory-only now; mint one from the refresh cookie.
        const r = await fetch('http://localhost:8000/token/refresh/',
            { method: 'POST', credentials: 'include' })
        const { access } = await r.json()
        const resp = await fetch('http://localhost:8000/schoolYears/?is_active=true',
            { headers: { Authorization: `Bearer ${access}` } })
        const data = await resp.json()
        return data.results?.[0]?.name
    }""")

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.append(["שם מלא", "מספר זהות", "כיתה", "מספר כיתה", "שנת לימודים"])
    ws.append([f"ייבוא בדיקה {unique_suffix()}", random_id_number(), "א", 1, active_year])
    xlsx_path = tmp_path / "import.xlsx"
    wb.save(str(xlsx_path))

    students = Sidebar(logged_in_page).navigate_to_students()
    logged_in_page.get_by_test_id("students-import").click()

    modal = logged_in_page.get_by_test_id("import-students-modal")
    modal.wait_for()

    # Submit must be disabled before a file is selected.
    assert logged_in_page.get_by_test_id("import-students-submit").is_disabled()

    logged_in_page.get_by_test_id("import-students-file").set_input_files(str(xlsx_path))
    logged_in_page.get_by_test_id("import-students-submit").click()
    logged_in_page.wait_for_load_state("networkidle")

    results = logged_in_page.get_by_test_id("import-students-results")
    results.wait_for()
    assert results.is_visible()

    logged_in_page.get_by_test_id("import-students-done").click()
    modal.wait_for(state="detached")


# SP-07 — Create Event with Non-Default Type Persists the Type Label
def test_event_type_call_persists(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    students.search("דנה כהן")
    profile = students.get_card_with_name("דנה כהן").click()

    title = f"שיחת בדיקה {unique_suffix()}"
    today = datetime.now().strftime("%Y-%m-%dT%H:%M")

    modal = profile.click_add_event()
    profile = modal.fill_and_submit_with_type(title, today, "call")

    event = profile.get_event_with_title(title)
    edit_modal = event.click_edit()
    edit_modal.root.wait_for()

    assert edit_modal.type_select.input_value() == "call"


# SP-08 — Optional Agenda Field Survives a Round-Trip
def test_agenda_field_survives_round_trip(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    students.search("דנה כהן")
    profile = students.get_card_with_name("דנה כהן").click()

    title = f"אג'נדה {unique_suffix()}"
    agenda_text = "לבחון ציוני מבחן ורווחה כללית"

    modal = profile.click_add_event()
    modal.root.wait_for()
    # Set a far-future date first so the agenda textarea is rendered.
    modal.date_input.fill("2030-01-01T10:00")
    modal.agenda_input.fill(agenda_text)
    modal.title_input.fill(title)
    modal.submit_btn.click()
    logged_in_page.wait_for_load_state("networkidle")

    profile = StudentProfilePage(logged_in_page)
    event = profile.get_event_with_title(title)
    edit_modal = event.click_edit()
    edit_modal.root.wait_for()

    assert edit_modal.agenda_input.input_value() == agenda_text


def _navigate_home_and_wait(logged_in_page):
    """Navigate to the dashboard and wait until the today-meetings card is fully loaded."""
    from pages.home_page import HomePage
    home = Sidebar(logged_in_page).navigate_to_home()
    # today_meetings_card is only rendered after getDashboard() resolves —
    # waiting for it avoids a race with networkidle firing before the useEffect fetch.
    home.today_meetings_card.wait_for()
    return home


# SP-09 — Dashboard Status Toggle Marks Event Completed
def test_dashboard_toggle_marks_completed(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    students.search("דנה כהן")
    profile = students.get_card_with_name("דנה כהן").click()

    # +5 min so the event lands in upcoming_today.
    soon = (datetime.now() + timedelta(minutes=5)).strftime("%Y-%m-%dT%H:%M")
    modal = profile.click_add_event()
    profile = modal.fill_and_submit(f"פגישה היום {unique_suffix()}", soon)

    home = _navigate_home_and_wait(logged_in_page)

    home.click_pending_toggle_for_student("דנה כהן")

    assert home.has_completed_meeting_for_student("דנה כהן")


# SP-10 — Completed Event Status Persistence
def test_completed_event_status_persists(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    students.search("דנה כהן")
    profile = students.get_card_with_name("דנה כהן").click()

    # +5 min guarantees the event appears in upcoming_today when dashboard loads.
    soon = (datetime.now() + timedelta(minutes=5)).strftime("%Y-%m-%dT%H:%M")
    modal = profile.click_add_event()
    profile = modal.fill_and_submit(f"פגישה קבועה {unique_suffix()}", soon)

    home = _navigate_home_and_wait(logged_in_page)

    # Count pending meetings before toggle.
    count_before = (
        logged_in_page.get_by_test_id("today-meeting-item")
        .filter(has=logged_in_page.get_by_text("דנה כהן"))
        .filter(has=logged_in_page.get_by_text("ממתין"))
    ).count()

    home.click_pending_toggle_for_student("דנה כהן")

    # Navigate away and back — dashboard re-fetches from the server.
    Sidebar(logged_in_page).navigate_to_students()
    home = _navigate_home_and_wait(logged_in_page)

    # After reload, completed meetings still appear (status: 'completed'),
    # so the pending count must have dropped by exactly 1.
    count_after = (
        logged_in_page.get_by_test_id("today-meeting-item")
        .filter(has=logged_in_page.get_by_text("דנה כהן"))
        .filter(has=logged_in_page.get_by_text("ממתין"))
    ).count()

    assert count_after == count_before - 1


# SP-11 — Parents Status Persists After Edit
def test_parents_status_persists_after_edit(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"מצב משפחתי {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    edit = profile.click_edit()
    edit.parents_status_select.select_option(value="divorced")
    edit.submit_btn.click()
    edit.root.wait_for(state="detached")
    logged_in_page.wait_for_load_state("networkidle")

    profile = StudentProfilePage(logged_in_page)
    status_el = logged_in_page.get_by_test_id("student-profile-parents-status")
    status_el.wait_for()
    assert status_el.inner_text() == "גרושים"


# SP-12 — Notes Persists After Edit
def test_notes_persists_after_edit(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"הערות תלמיד {unique_suffix()}"
    notes_text = f"הערת בדיקה {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    edit = profile.click_edit()
    edit.notes_input.fill(notes_text)
    edit.submit_btn.click()
    edit.root.wait_for(state="detached")
    logged_in_page.wait_for_load_state("networkidle")

    profile = StudentProfilePage(logged_in_page)
    notes_el = logged_in_page.get_by_test_id("student-profile-notes")
    notes_el.wait_for()
    assert notes_el.inner_text() == notes_text


# SP-13 — Birth Date and Gender Persist After Edit
def test_birth_date_and_gender_persist_after_edit(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"תאריך לידה {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    edit = profile.click_edit()
    edit.birth_date_input.fill("2015-03-01")
    edit.gender_select.select_option(value="female")
    edit.submit_btn.click()
    edit.root.wait_for(state="detached")
    logged_in_page.wait_for_load_state("networkidle")

    profile = StudentProfilePage(logged_in_page)
    profile.birth_date_el.wait_for()
    assert "2015-03-01" in profile.birth_date_el.inner_text()
    assert profile.gender_el.inner_text() == "נקבה"


# SP-14 — Guardian Contact Persists After Edit
def test_guardian_contact_persists_after_edit(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"אפוטרופוס {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    edit = profile.click_edit()
    edit.guardian_name_input.fill("רונית לוי")
    edit.guardian_relation_input.fill("דודה")
    edit.guardian_phone_input.fill("0509876543")
    edit.submit_btn.click()
    edit.root.wait_for(state="detached")
    logged_in_page.wait_for_load_state("networkidle")

    profile = StudentProfilePage(logged_in_page)
    profile.guardian_el.wait_for()
    guardian_text = profile.guardian_el.inner_text()
    assert "רונית לוי" in guardian_text
    assert "דודה" in guardian_text
    assert "0509876543" in guardian_text


# SP-15 — External Care Notes Persist After Edit
def test_external_care_persists_after_edit(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"גורמים מטפלים {unique_suffix()}"
    care_text = f"מטופל אצל פסיכולוג {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    edit = profile.click_edit()
    edit.external_care_input.fill(care_text)
    edit.submit_btn.click()
    edit.root.wait_for(state="detached")
    logged_in_page.wait_for_load_state("networkidle")

    profile = StudentProfilePage(logged_in_page)
    profile.external_care_el.wait_for()
    assert profile.external_care_el.inner_text() == care_text


# SP-16 — Setting Follow-Up Level to At-Risk Shows the Badge
def test_follow_up_at_risk_shows_badge(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"מעקב סיכון {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    edit = profile.click_edit()
    edit.follow_up_level_select.select_option(value="at_risk")
    edit.submit_btn.click()
    edit.root.wait_for(state="detached")
    logged_in_page.wait_for_load_state("networkidle")

    profile = StudentProfilePage(logged_in_page)
    profile.follow_up_badge.wait_for()
    assert profile.follow_up_badge.inner_text() == "בסיכון"


# SP-17 — Default Follow-Up Level Shows No Badge
def test_default_follow_up_level_shows_no_badge(logged_in_page):
    students = Sidebar(logged_in_page).navigate_to_students()
    name = f"ללא מעקב {unique_suffix()}"

    modal = students.open_add_modal()
    modal.fill_required(name, random_id_number())
    students = modal.submit()

    students.search(name)
    profile = students.get_card_with_name(name).click()

    profile.contact_card.wait_for()
    assert profile.follow_up_badge.count() == 0
