from playwright.sync_api import Locator

from base_page import BasePage


class StudentReportPage(BasePage):
    def __init__(self, page):
        super().__init__(page)
        self.root: Locator = page.get_by_test_id("student-report-page")
        self.content: Locator = page.get_by_test_id("report-content")
        self.header: Locator = page.get_by_test_id("report-header")
        self.student_name: Locator = page.get_by_test_id("report-student-name")
        self.year_name: Locator = page.get_by_test_id("report-year-name")
        self.details_section: Locator = page.get_by_test_id("report-details")
        self.enrollments_section: Locator = page.get_by_test_id("report-enrollments")
        self.events_section: Locator = page.get_by_test_id("report-events")
        self.event_cards: Locator = page.get_by_test_id("report-event")
        self.documents_section: Locator = page.get_by_test_id("report-documents")
        self.back_btn: Locator = page.get_by_test_id("report-back-btn")
        self.year_select: Locator = page.get_by_test_id("report-year-select")
        self.print_btn: Locator = page.get_by_test_id("report-print-btn")

    def select_year_by_index(self, index: int) -> str:
        """Select the year option at the given index and return its label."""
        label = self.year_select.locator("option").nth(index).inner_text()
        self.year_select.select_option(index=index)
        self.page.wait_for_load_state("networkidle")
        return label

    def select_all_years(self) -> None:
        self.year_select.select_option(value="")
        self.page.wait_for_load_state("networkidle")

    def click_back(self) -> "StudentProfilePage":
        from pages.student_profile_page import StudentProfilePage

        self.back_btn.click()
        return StudentProfilePage(self.page)
