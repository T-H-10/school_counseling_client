import re

from playwright.sync_api import Locator

from base_page import BasePage


class AdminArchivePage(BasePage):
    def __init__(self, page):
        super().__init__(page)
        self.root: Locator = page.get_by_test_id("admin-archive-page")
        self.school_filter: Locator = page.get_by_test_id("admin-archive-school-filter")

    def switch_to_tab(self, entity_type: str) -> None:
        """entity_type is one of: students, enrollments, studentEvents, lessons, lessonAssignments."""
        self.page.get_by_test_id(f"admin-archive-tab-{entity_type}").click()
        self.page.wait_for_load_state("networkidle")

    def select_school(self, label: str) -> None:
        self.school_filter.select_option(label=label)
        self.page.wait_for_load_state("networkidle")

    def select_school_by_id(self, school_id) -> None:
        """Select by <option value>, not label — school names aren't
        guaranteed unique in a long-lived dev database."""
        self.school_filter.select_option(value=str(school_id))
        self.page.wait_for_load_state("networkidle")

    def tab_count(self, entity_type: str) -> int:
        text = self.page.get_by_test_id(f"admin-archive-tab-{entity_type}").inner_text()
        match = re.search(r"\((\d+)\)", text)
        return int(match.group(1)) if match else 0

    def get_row(self, entity_type: str, entity_id: int) -> Locator:
        return self.page.get_by_test_id(f"admin-archive-row-{entity_type}-{entity_id}")

    def get_restore_btn(self, entity_type: str, entity_id: int) -> Locator:
        return self.page.get_by_test_id(f"admin-archive-restore-{entity_type}-{entity_id}")

    def find_row_by_label(self, label: str) -> Locator:
        return self.root.locator("[data-testid^='admin-archive-row-']").filter(
            has=self.page.get_by_text(label, exact=True)
        ).first

    def row_id_from_testid(self, row: Locator) -> int:
        testid = row.get_attribute("data-testid")
        return int(testid.rsplit("-", 1)[-1])

    def open_restore_confirm(self, entity_type: str, entity_id: int) -> "ConfirmRestoreModal":
        from modals.confirm_restore_modal import ConfirmRestoreModal

        self.get_restore_btn(entity_type, entity_id).click()
        return ConfirmRestoreModal(self.page)
