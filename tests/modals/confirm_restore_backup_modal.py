from playwright.sync_api import Locator

from base_page import BasePage


class ConfirmRestoreBackupModal(BasePage):
    """The ConfirmActionModal instance used by AdminBackupPage."""

    def __init__(self, page):
        super().__init__(page)
        self.root: Locator = page.get_by_test_id("admin-backup-confirm-restore-modal")
        self.confirm_btn: Locator = page.get_by_test_id("admin-backup-confirm-restore-btn")
        self.cancel_btn: Locator = page.get_by_test_id("admin-backup-cancel-restore-btn")

    def confirm(self) -> None:
        self.confirm_btn.click()
        self.page.wait_for_load_state("networkidle")

    def cancel(self) -> None:
        self.cancel_btn.click()
