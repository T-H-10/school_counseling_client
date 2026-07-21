from playwright.sync_api import Locator

from base_page import BasePage


class AdminBackupPage(BasePage):
    def __init__(self, page):
        super().__init__(page)
        self.root: Locator = page.get_by_test_id("admin-backup-page")
        self.create_btn: Locator = page.get_by_test_id("admin-backup-create-btn")

    def create_backup(self) -> None:
        self.create_btn.click()
        self.page.wait_for_load_state("networkidle")

    def get_row(self, filename: str) -> Locator:
        return self.page.get_by_test_id(f"admin-backup-row-{filename}")

    def get_restore_btn(self, filename: str) -> Locator:
        return self.page.get_by_test_id(f"admin-backup-restore-{filename}")

    def get_all_rows(self) -> Locator:
        return self.page.locator("[data-testid^='admin-backup-row-']")

    def open_restore_confirm(self, filename: str) -> "ConfirmRestoreBackupModal":
        from modals.confirm_restore_backup_modal import ConfirmRestoreBackupModal

        self.get_restore_btn(filename).click()
        return ConfirmRestoreBackupModal(self.page)
