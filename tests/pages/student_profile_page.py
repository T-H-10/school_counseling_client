from playwright.sync_api import Locator

from base_page import BasePage
from components.event_card import EventCard
from modals.add_event_modal import AddEventModal


class StudentProfilePage(BasePage):
    def __init__(self, page):
        super().__init__(page)
        self.back_link: Locator = page.get_by_text("חזרה לרשימת התלמידים")
        self.add_event_btn: Locator = page.get_by_test_id("student-profile-add-event")
        self.edit_btn: Locator = page.get_by_test_id("student-profile-edit")
        self.report_btn: Locator = page.get_by_test_id("student-profile-report")
        self.name_heading: Locator = page.get_by_test_id("student-profile-name")
        self.contact_card: Locator = page.get_by_test_id("student-profile-contact")
        self.birth_date_el: Locator = page.get_by_test_id("student-profile-birth-date")
        self.gender_el: Locator = page.get_by_test_id("student-profile-gender")
        self.guardian_el: Locator = page.get_by_test_id("student-profile-guardian")
        self.external_care_el: Locator = page.get_by_test_id("student-profile-external-care")
        self.follow_up_badge: Locator = page.get_by_test_id("student-profile-follow-up-badge")

    def get_back_link_text(self) -> str:
        return self.back_link.inner_text()

    def click_add_event(self) -> AddEventModal:
        self.add_event_btn.click()
        return AddEventModal(self.page)

    def click_edit(self) -> "EditStudentModal":
        from modals.edit_student_modal import EditStudentModal

        self.edit_btn.click()
        return EditStudentModal(self.page)

    def open_report(self) -> "StudentReportPage":
        from pages.student_report_page import StudentReportPage

        self.report_btn.click()
        return StudentReportPage(self.page)

    def get_event_with_title(self, title: str) -> EventCard:
        root = self.page.get_by_test_id("timeline-event").filter(
            has=self.page.get_by_test_id("timeline-event-title").filter(
                has_text=title
            )
        ).first
        return EventCard(self.page, root)
