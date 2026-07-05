from playwright.sync_api import Locator

from base_page import BasePage


class EditStudentModal(BasePage):
    def __init__(self, page):
        super().__init__(page)
        # Reuses the same field test ids as the add-student modal; only the
        # container and action buttons differ.
        self.root: Locator = page.get_by_test_id("edit-student-modal")
        self.full_name_input: Locator = page.get_by_test_id("student-full-name")
        self.id_number_input: Locator = page.get_by_test_id("student-id-number")
        self.address_input: Locator = page.get_by_test_id("student-address")
        self.mother_name_input: Locator = page.get_by_test_id("student-mother-name")
        self.mother_phone_input: Locator = page.get_by_test_id("student-mother-phone")
        self.father_name_input: Locator = page.get_by_test_id("student-father-name")
        self.father_phone_input: Locator = page.get_by_test_id("student-father-phone")
        self.parents_status_select: Locator = page.get_by_test_id("student-parents-status")
        self.notes_input: Locator = page.get_by_test_id("student-notes")
        self.birth_date_input: Locator = page.get_by_test_id("student-birth-date")
        self.gender_select: Locator = page.get_by_test_id("student-gender")
        self.guardian_name_input: Locator = page.get_by_test_id("student-guardian-name")
        self.guardian_relation_input: Locator = page.get_by_test_id("student-guardian-relation")
        self.guardian_phone_input: Locator = page.get_by_test_id("student-guardian-phone")
        self.external_care_input: Locator = page.get_by_test_id("student-external-care")
        self.follow_up_level_select: Locator = page.get_by_test_id("student-follow-up-level")
        self.submit_btn: Locator = page.get_by_test_id("edit-student-submit")
        self.cancel_btn: Locator = page.get_by_test_id("edit-student-cancel")
        # FieldError <p> has no data-testid; use xpath sibling traversal.
        self.mother_phone_error: Locator = page.get_by_test_id("student-mother-phone").locator(
            "xpath=following-sibling::*[1]"
        )

    def set_contact_and_submit(self, address: str, mother_phone: str) -> "StudentProfilePage":
        from pages.student_profile_page import StudentProfilePage

        self.address_input.fill(address)
        self.mother_phone_input.fill(mother_phone)
        self.submit_btn.click()
        self.root.wait_for(state="detached")
        self.page.wait_for_load_state("networkidle")
        return StudentProfilePage(self.page)

    def submit_expecting_error(self) -> "EditStudentModal":
        # Clicks submit but does NOT wait for the modal to close — caller checks
        # the error locators while the modal remains open.
        self.submit_btn.click()
        return self

    def cancel(self) -> "StudentProfilePage":
        from pages.student_profile_page import StudentProfilePage

        self.cancel_btn.click()
        self.root.wait_for(state="detached")
        return StudentProfilePage(self.page)
