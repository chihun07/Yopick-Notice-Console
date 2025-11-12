import type { NoticeSummary } from "@/models/notice";

export function getNoticeTimestamp(notice: NoticeSummary) {
  return notice.postedAt ?? notice.createdAt;
}

export function getNoticeTimeValue(notice: NoticeSummary) {
  const timestamp = getNoticeTimestamp(notice);
  if (!timestamp) return 0;
  const time = new Date(timestamp).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export function isNoticeNew(notice: NoticeSummary, now = Date.now()) {
  const timeValue = getNoticeTimeValue(notice);
  if (timeValue === 0) {
    return false;
  }
  const threeDays = 3 * 24 * 60 * 60 * 1000;
  return now - timeValue <= threeDays;
}

export function orderNotices(
  notices: NoticeSummary[],
  now = Date.now(),
) {
  if (notices.length === 0) {
    return notices;
  }

  const fresh: NoticeSummary[] = [];
  const regular: NoticeSummary[] = [];

  for (const notice of notices) {
    if (isNoticeNew(notice, now)) {
      fresh.push(notice);
    } else {
      regular.push(notice);
    }
  }

  if (fresh.length === 0) {
    return notices;
  }

  fresh.sort((a, b) => getNoticeTimeValue(b) - getNoticeTimeValue(a));

  return [...fresh, ...regular];
}
