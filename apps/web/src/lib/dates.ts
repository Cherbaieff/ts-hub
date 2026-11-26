const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

export const formatDateTime = (value: string | number | Date): string =>
  dateTimeFormatter.format(new Date(value));

export const formatDate = (value: string | number | Date): string =>
  dateFormatter.format(new Date(value));
