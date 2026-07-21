"""Admin backup & restore UI (Step 5, desktop/hybrid only).

Only runs meaningfully when the backend is started with a non-cloud
DEPLOYMENT_MODE (the sidebar link and the /backup/ API route are both gated
on that) — see docs/implementation-steps.md Step 4/5. Restore is never
confirmed here: doing so would overwrite the shared dev database other tests
depend on. Only the safe, additive/cancel-only parts of the flow are covered.
"""

from playwright.sync_api import expect

from pages import AdminOverviewPage, LoginPage
from components import Sidebar


def _login_as_admin(page):
    page.goto("/login")
    login = LoginPage(page)
    login.fill_username_tb("user")
    login.fill_password_tb("userf2")
    login.click_login_btn()
    AdminOverviewPage(page).root.wait_for()
    return page


def test_admin_can_create_backup_and_see_it_listed(page):
    _login_as_admin(page)
    backup_page = Sidebar(page).navigate_to_admin_backup()
    backup_page.root.wait_for()

    rows_before = backup_page.get_all_rows().count()
    backup_page.create_backup()

    expect(backup_page.get_all_rows()).to_have_count(rows_before + 1)


def test_restore_confirm_modal_opens_and_cancels_without_restoring(page):
    _login_as_admin(page)
    backup_page = Sidebar(page).navigate_to_admin_backup()
    backup_page.root.wait_for()

    backup_page.create_backup()
    filename = backup_page.get_all_rows().first.get_attribute("data-testid").removeprefix(
        "admin-backup-row-"
    )

    confirm_modal = backup_page.open_restore_confirm(filename)
    confirm_modal.root.wait_for()
    confirm_modal.cancel()
    confirm_modal.root.wait_for(state="detached")

    # The row is still there — cancel must not have triggered a restore.
    expect(backup_page.get_row(filename)).to_have_count(1)
