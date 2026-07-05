from playwright.sync_api import Locator

from base_page import BasePage


class AdminOverviewPage(BasePage):
    def __init__(self, page):
        super().__init__(page)
        self.root: Locator = page.get_by_test_id("admin-overview-page")
        self.stat_cards: Locator = page.get_by_test_id("dashboard-stat")

    def stat_card(self, label: str) -> Locator:
        return self.page.locator(f'[data-testid="dashboard-stat"][data-stat-label="{label}"]')
