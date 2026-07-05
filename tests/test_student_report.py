from datetime import datetime

from components import Sidebar
from utils import unique_suffix


def _open_report_for(logged_in_page, name="דנה כהן"):
    students = Sidebar(logged_in_page).navigate_to_students()
    # Search first: the list is paginated/infinite-scroll, so without a search
    # the seed student may sit past the first page and never render.
    students.search(name)
    profile = students.get_card_with_name(name).click()
    report = profile.open_report()
    report.content.wait_for()
    return report


# SR-01 — Report Opens from the Profile and Shows the Student Name
def test_report_opens_with_student_name(logged_in_page):
    report = _open_report_for(logged_in_page)

    assert "/report" in logged_in_page.url
    assert "דנה כהן" in report.student_name.inner_text()


# SR-02 — All Report Sections Render
def test_report_sections_render(logged_in_page):
    report = _open_report_for(logged_in_page)

    assert report.header.is_visible()
    assert report.details_section.is_visible()
    assert report.enrollments_section.is_visible()
    assert report.events_section.is_visible()
    assert report.documents_section.is_visible()


# SR-03 — Year Filter Excludes Out-of-Year Events
def test_year_filter_excludes_out_of_year_events(logged_in_page):
    # Create an event far outside any seeded school year (Jan 2035).
    students = Sidebar(logged_in_page).navigate_to_students()
    # Search first: the list is paginated/infinite-scroll, so without a search
    # the seed student may sit past the first page and never render.
    students.search("דנה כהן")
    profile = students.get_card_with_name("דנה כהן").click()
    title = f"אירוע עתידי {unique_suffix()}"
    modal = profile.click_add_event()
    profile = modal.fill_and_submit(title, "2035-01-01T10:00")

    report = profile.open_report()
    report.content.wait_for()

    # Unfiltered ("all years") — the event is included.
    assert report.event_cards.filter(has_text=title).count() == 1

    # Any seeded school year excludes a 2035 event.
    label = report.select_year_by_index(1)
    report.content.wait_for()
    assert label in report.year_name.inner_text()
    assert report.event_cards.filter(has_text=title).count() == 0

    # Back to all years — the event returns and the year badge disappears.
    report.select_all_years()
    report.content.wait_for()
    assert report.event_cards.filter(has_text=title).count() == 1
    assert report.year_name.count() == 0


# SR-04 — Print Media Hides the Toolbar but Keeps the Content
def test_print_hides_toolbar(logged_in_page):
    report = _open_report_for(logged_in_page)

    logged_in_page.emulate_media(media="print")
    assert not report.print_btn.is_visible()
    assert not report.year_select.is_visible()
    assert not report.back_btn.is_visible()
    assert report.content.is_visible()
    logged_in_page.emulate_media(media=None)


# SR-05 — Back Button Returns to the Student Profile
def test_back_returns_to_profile(logged_in_page):
    report = _open_report_for(logged_in_page)

    profile = report.click_back()
    profile.name_heading.wait_for()
    assert "דנה כהן" in profile.name_heading.inner_text()
