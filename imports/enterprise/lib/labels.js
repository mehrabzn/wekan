'use strict';

// Column headers and the Critical yes/no value, in the same words the
// enterprise UI already shows.

const PACKS = {
  en: {
    task: 'Task',
    start: 'Start',
    finish: 'Finish',
    duration: 'Duration',
    critical: 'Critical',
    float: 'Float',
    yes: 'yes',
    no: 'no',
    code: 'Code',
    name: 'Name',
    status: 'Status',
    progress: 'Progress',
    budget: 'Budget',
    due: 'Due',
    user: 'User',
    tasks: 'Tasks',
    done: 'Done',
    minutes: 'Minutes',
    equipment: 'Equipment',
    quantity: 'Quantity',
    total: 'Total',
    procurement: 'Procurement',
    number: 'Number',
    subject: 'Subject',
    when: 'When',
    actor: 'Actor',
    action: 'Action',
    entity: 'Entity',
    milestone: 'Milestone',
    'report-project-status': 'Project status',
    'report-project-progress': 'Project progress',
    'report-overdue-tasks': 'Overdue tasks',
    'report-user-performance': 'User performance',
    'report-time-spent': 'Time spent',
    'report-lom-cost': 'Equipment cost',
    'report-procurement': 'Procurement',
    'report-letters': 'Letters',
    'report-letter-flow': 'Letter flow',
    'report-activity': 'Activity',
    'report-security': 'Security',
    'status-planning': 'Planning',
    'status-active': 'Active',
    'status-on_hold': 'On hold',
    'status-completed': 'Completed',
    'status-cancelled': 'Cancelled',
    'status-backlog': 'Backlog',
    'status-todo': 'To do',
    'status-in_progress': 'In progress',
    'status-in_review': 'In review',
    'status-testing': 'Testing',
    'status-done': 'Done',
    'status-draft': 'Draft',
    'status-pending_approval': 'Pending approval',
    'status-sent': 'Sent',
    'status-received': 'Received',
    'status-referred': 'Referred',
    'status-answered': 'Answered',
    'status-archived': 'Archived',
  },
  fa: {
    task: 'وظیفه',
    start: 'شروع',
    finish: 'پایان',
    duration: 'مدت (روز)',
    critical: 'بحرانی',
    float: 'شناوری',
    yes: 'بله',
    no: 'خیر',
    code: 'کد',
    name: 'نام',
    status: 'وضعیت',
    progress: 'پیشرفت',
    budget: 'بودجه',
    due: 'مهلت',
    user: 'کاربر',
    tasks: 'وظایف',
    done: 'انجام‌شده',
    minutes: 'دقیقه',
    equipment: 'تجهیز',
    quantity: 'تعداد',
    total: 'جمع',
    procurement: 'تدارکات',
    number: 'شماره',
    subject: 'موضوع',
    when: 'زمان',
    actor: 'عامل',
    action: 'عمل',
    entity: 'موجودیت',
    milestone: 'مایلستون',
    'report-project-status': 'وضعیت پروژه‌ها',
    'report-project-progress': 'پیشرفت پروژه‌ها',
    'report-overdue-tasks': 'وظایف دارای تأخیر',
    'report-user-performance': 'عملکرد کاربران',
    'report-time-spent': 'زمان صرف‌شده',
    'report-lom-cost': 'هزینه تجهیزات',
    'report-procurement': 'تدارکات',
    'report-letters': 'مکاتبات',
    'report-letter-flow': 'گردش نامه',
    'report-activity': 'فعالیت',
    'report-security': 'امنیت',
    'status-planning': 'برنامه‌ریزی',
    'status-active': 'فعال',
    'status-on_hold': 'متوقف',
    'status-completed': 'تکمیل‌شده',
    'status-cancelled': 'لغو شده',
    'status-backlog': 'انباشت',
    'status-todo': 'برای انجام',
    'status-in_progress': 'در حال انجام',
    'status-in_review': 'در بازبینی',
    'status-testing': 'آزمایش',
    'status-done': 'انجام‌شده',
    'status-draft': 'پیش‌نویس',
    'status-pending_approval': 'در انتظار تأیید',
    'status-sent': 'ارسال‌شده',
    'status-received': 'دریافت‌شده',
    'status-referred': 'ارجاع‌شده',
    'status-answered': 'پاسخ‌داده‌شده',
    'status-archived': 'بایگانی',
  },
};

function text(lang, key) {
  const pack = PACKS[lang] || PACKS.en;
  if (pack[key] != null) return pack[key];
  if (PACKS.en[key] != null) return PACKS.en[key];
  return key;
}

function resolveLocale(input, settings) {
  const source = input || {};
  const lang = source.lang === 'en' || source.lang === 'fa'
    ? source.lang
    : ((settings && settings.defaultLanguage) || 'fa');
  const calendar = source.calendar === 'jalali' || source.calendar === 'gregorian'
    ? source.calendar
    : (lang === 'fa' ? 'jalali' : ((settings && settings.calendar) || 'gregorian'));
  return { lang, calendar };
}

module.exports = { text, resolveLocale, PACKS };
