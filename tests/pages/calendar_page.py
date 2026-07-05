from playwright.sync_api import Locator

from base_page import BasePage


class CalendarPage(BasePage):
    def __init__(self, page):
        super().__init__(page)
        self.header: Locator = page.get_by_role("heading", name="לוח שנה")
        self.container: Locator = page.get_by_test_id("calendar-container")
        self.month_btn: Locator = page.get_by_role("button", name="חודש")
        self.week_btn: Locator = page.get_by_role("button", name="שבוע")
        self.day_btn: Locator = page.get_by_role("button", name="יום")
        self.next_btn: Locator = page.get_by_role("button", name="הבא")
        self.day_cells: Locator = page.get_by_test_id("calendar-day-cell")

    def get_page_header(self) -> str:
        return self.header.text_content()

    def switch_to_month(self) -> None:
        self.month_btn.click()

    def switch_to_day(self) -> None:
        self.day_btn.click()

    def open_create_from_slot(self) -> "CreateFromSlotModal":
        from modals.create_from_slot_modal import CreateFromSlotModal

        # Months accumulate leftover events from earlier test runs indefinitely (there's
        # no cleanup), so "the whole month is empty" stops being reliably findable within
        # a bounded number of months. Instead, find a specific day cell whose row has no
        # event overlapping it — that's the actual precondition for onSelectSlot to fire
        # instead of hitting an existing event.
        self.switch_to_month()
        self.day_cells.first.wait_for()
        cell = None
        for _ in range(24):
            # Settle the events fetch before inspecting, otherwise a not-yet-loaded month
            # reads as empty and we land a slot on a cell another test already populated.
            self.page.wait_for_load_state("networkidle")
            cell = self._find_unobstructed_cell()
            if cell is not None:
                break
            self.next_btn.click()

        assert cell is not None, "Could not find an unobstructed day cell in the next 24 months"

        # react-big-calendar fires onSelectSlot on a mouse down→up over a day cell,
        # not on a synthetic click — so drive a real mouse sequence.
        # ~0.7 down the cell is the reliable hit zone: the top holds the date number
        # and the very bottom edge falls outside react-big-calendar's selectable area.
        box = cell.bounding_box()
        self.page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] * 0.7)
        self.page.mouse.down()
        self.page.mouse.up()
        modal = CreateFromSlotModal(self.page)
        modal.root.wait_for()
        return modal

    def _find_unobstructed_cell(self) -> Locator | None:
        """Return a day cell whose row has no event overlapping its vertical range, or None."""
        events = self.page.locator(".rbc-event")
        event_boxes = [
            box for box in (events.nth(i).bounding_box() for i in range(events.count())) if box
        ]
        for i in range(self.day_cells.count()):
            box = self.day_cells.nth(i).bounding_box()
            if box is None:
                continue
            cell_top, cell_bottom = box["y"], box["y"] + box["height"]
            if not any(
                eb["y"] < cell_bottom and eb["y"] + eb["height"] > cell_top
                for eb in event_boxes
            ):
                return self.day_cells.nth(i)
        return None

    def get_event_by_title(self, title: str) -> Locator:
        return self.page.locator(".rbc-event", has_text=title).first

    def open_event_detail(self, title: str) -> "EventDetailPanel":
        from modals.event_detail_panel import EventDetailPanel

        self.get_event_by_title(title).click()
        panel = EventDetailPanel(self.page)
        panel.root.wait_for()
        return panel
