import { Table } from "@/components/ui/table";
import { BaseActionsDropdown } from "../BaseActionsDropdown";
import { BaseTableHeader } from "./BaseTableHeader";
import { BaseTableBody } from "./BaseTableBody";

export function BaseTable() {
  return (
    <Table className="bg-inherit border-none" align="center" size="full">
      <BaseTableHeader
        columns={[
          { id: "project", text: "Project" },
          { id: "keys", text: "Keys" },
          {
            id: "translated",
            text: "Translated",
            tooltip: "Percentage of keys translated across all locales",
          },
          { id: "updated", text: "Updated" },
          { id: "actions", text: "Actions", align: "right" },
        ]}
      />
      <BaseTableBody
        columnsCount={5}
        rows={[
          {
            id: "dcr-ui",
            cells: [
              { text: "DCR UI" },
              { text: "10.123" },
              { text: "98%" },
              { text: "Nov 7, 2026, 14:21" },
              {
                align: "right",
                content: (
                  <BaseActionsDropdown
                    actions={[
                      { dropdownText: "Edit", dropdownHandler: () => {} },
                      {
                        dropdownText: "Archive",
                        dropdownHandler: () => {},
                        isDisabled: true,
                        includeSeparator: true,
                      },
                      {
                        dropdownText: "Delete",
                        dropdownHandler: () => {},
                        variant: "destructive",
                      },
                    ]}
                  />
                ),
              },
            ],
          },
          {
            id: "dcr-ui",
            cells: [
              { text: "DCR UI" },
              { text: "10.123" },
              { text: "98%" },
              { text: "Nov 7, 2026, 14:21" },
              {
                align: "right",
                content: (
                  <BaseActionsDropdown
                    actions={[
                      { dropdownText: "Edit", dropdownHandler: () => {} },
                      {
                        dropdownText: "Archive",
                        dropdownHandler: () => {},
                        isDisabled: true,
                        includeSeparator: true,
                      },
                      {
                        dropdownText: "Delete",
                        dropdownHandler: () => {},
                        variant: "destructive",
                      },
                    ]}
                  />
                ),
              },
            ],
          },
          {
            id: "dcr-ui",
            cells: [
              { text: "DCR UI" },
              { text: "10.123" },
              { text: "98%" },
              { text: "Nov 7, 2026, 14:21" },
              {
                align: "right",
                content: (
                  <BaseActionsDropdown
                    actions={[
                      { dropdownText: "Edit", dropdownHandler: () => {} },
                      {
                        dropdownText: "Archive",
                        dropdownHandler: () => {},
                        isDisabled: true,
                        includeSeparator: true,
                      },
                      {
                        dropdownText: "Delete",
                        dropdownHandler: () => {},
                        variant: "destructive",
                      },
                    ]}
                  />
                ),
              },
            ],
          },
          {
            id: "dcr-ui",
            cells: [
              { text: "DCR UI" },
              { text: "10.123" },
              { text: "98%" },
              { text: "Nov 7, 2026, 14:21" },
              {
                align: "right",
                content: (
                  <BaseActionsDropdown
                    actions={[
                      { dropdownText: "Edit", dropdownHandler: () => {} },
                      {
                        dropdownText: "Archive",
                        dropdownHandler: () => {},
                        isDisabled: true,
                        includeSeparator: true,
                      },
                      {
                        dropdownText: "Delete",
                        dropdownHandler: () => {},
                        variant: "destructive",
                      },
                    ]}
                  />
                ),
              },
            ],
          },
        ]}
      />
    </Table>
  );
}
