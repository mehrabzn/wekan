// Enterprise shell. Templates are registered at the bottom of this file.
import { Meteor } from 'meteor/meteor';
import { Session } from 'meteor/session';
import { Template } from 'meteor/templating';
import { ReactiveDict } from 'meteor/reactive-dict';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';
import { formatJalaliDate, jalaliToGregorian } from '/imports/lib/jalaliDate';
import { enterpriseText } from '/imports/enterprise/client/i18n';
import { EnterpriseMessages } from '/imports/enterprise/collections';
import '/imports/enterprise/client/enterprise.css';

/* Generated from templates.html. Do not edit by hand. */
var Template = Package["templating-runtime"].Template;
var HTML = Package.htmljs.HTML;
var Blaze = Package.blaze.Blaze;
var Spacebars = Package.spacebars.Spacebars;

Template.__checkName("enterpriseShell");
Template["enterpriseShell"] = new Template("Template.enterpriseShell", (function () { var view = this; return HTML.MAIN({"class": "epm", dir: (function () { return Spacebars.mustache(view.lookup("dir")); })}, "\n    ", HTML.NAV({"class": "epm-nav", "aria-label": (function () { return Spacebars.mustache(view.lookup("t"), "product"); })}, "\n      ", HTML.DIV({"class": "epm-brand"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "product"); })), "\n      ", Blaze.Each(function () { return Spacebars.call(view.lookup("sections")); }, (function () { return ["\n        ", HTML.BUTTON({type: "button", "class": (function () { return Spacebars.mustache(view.lookup("sectionClass")); }), "data-section": (function () { return Spacebars.mustache(view.lookup("id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), view.lookup("id")); })), "\n      "]; })), "\n      ", HTML.DIV({"class": "epm-prefs"}, "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "language"); }), "\n          ", HTML.SELECT({"class": "js-lang"}, "\n            ", HTML.OPTION({value: "fa", selected: (function () { return Spacebars.mustache(view.lookup("isFa")); })}, "فارسی"), "\n            ", HTML.OPTION({value: "en", selected: (function () { return Spacebars.mustache(view.lookup("isEn")); })}, "English"), "\n          "), "\n        "), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "theme"); }), "\n          ", HTML.SELECT({"class": "js-theme"}, "\n            ", HTML.OPTION({value: "light"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "light"); })), "\n            ", HTML.OPTION({value: "dark"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "dark"); })), "\n          "), "\n        "), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "calendar"); }), "\n          ", HTML.SELECT({"class": "js-calendar"}, "\n            ", HTML.OPTION({value: "jalali"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "jalali"); })), "\n            ", HTML.OPTION({value: "gregorian"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "gregorian"); })), "\n          "), "\n        "), "\n      "), "\n    "), "\n    ", HTML.SECTION({"class": "epm-main"}, "\n      ", Blaze.If(function () { return Spacebars.call(view.lookup("error")); }, (function () { return HTML.P({"class": "epm-error", role: "alert"}, Blaze.View("lookup:error", function () { return Spacebars.mustache(view.lookup("error")); })); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "dashboard"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseDashboard")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "projects"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseProjects")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "project"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseProject")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "gantt"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseGantt")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "lom"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseLom")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "chat"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseChat")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "letters"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseLetters")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "documents"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseDocuments")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "organization"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseOrg")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "reports"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseReports")); })), "\n      ", Blaze.If(function () { return Spacebars.dataMustache(view.lookup("is"), "admin"); }, (function () { return Spacebars.include(view.lookupTemplate("enterpriseAdmin")); })), "\n    "), "\n  "); }));

Template.__checkName("enterpriseDashboard");
Template["enterpriseDashboard"] = new Template("Template.enterpriseDashboard", (function () { var view = this; return [HTML.DIV({"class": "epm-grid"}, "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("metrics")); }, (function () { return ["\n      ", HTML.ARTICLE({"class": "epm-card epm-metric"}, HTML.SPAN({"class": "epm-muted"}, Blaze.View("lookup:label", function () { return Spacebars.mustache(view.lookup("label")); })), HTML.STRONG(Blaze.View("lookup:value", function () { return Spacebars.mustache(view.lookup("value")); }))), "\n    "]; })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "progress"); })), "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("progress")); }, (function () { return ["\n      ", HTML.DIV({"class": "epm-progress"}, "\n        ", HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })), "\n        ", HTML.SPAN({"class": "epm-status"}, Blaze.View("lookup:statusLabel", function () { return Spacebars.mustache(view.lookup("statusLabel"), view.lookup("status")); })), "\n        ", Blaze.If(function () { return Spacebars.call(view.lookup("hasProgress")); }, (function () { return ["\n          ", HTML.DIV({"class": "epm-bar"}, HTML.SPAN({style: (function () { return Spacebars.mustache(view.lookup("progressStyle")); })})), "\n          ", HTML.SPAN(Blaze.View("lookup:percent", function () { return Spacebars.mustache(view.lookup("percent")); }), "%"), "\n        "]; }), (function () { return ["\n          ", HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "noProgress"); })), "\n        "]; })), "\n      "), "\n    "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "letters"); })), "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("letters")); }, (function () { return HTML.DIV(HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:subject", function () { return Spacebars.mustache(view.lookup("subject")); })), " — ", Blaze.View("lookup:number", function () { return Spacebars.mustache(view.lookup("number")); }), " ", HTML.SPAN({"class": "epm-status"}, Blaze.View("lookup:statusLabel", function () { return Spacebars.mustache(view.lookup("statusLabel"), view.lookup("status")); }))); }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "activity"); })), "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("activity")); }, (function () { return HTML.DIV(HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:action", function () { return Spacebars.mustache(view.lookup("action")); })), " ", HTML.SPAN({"class": "epm-muted"}, Blaze.View("lookup:entity", function () { return Spacebars.mustache(view.lookup("entity")); }), " · ", Blaze.View("lookup:actorId", function () { return Spacebars.mustache(view.lookup("actorId")); }))); }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "performance"); })), "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("performance")); }, (function () { return HTML.DIV(Blaze.View("lookup:userId", function () { return Spacebars.mustache(view.lookup("userId")); }), " ", HTML.SPAN({"class": "epm-muted"}, Blaze.View("lookup:done", function () { return Spacebars.mustache(view.lookup("done")); }), " / ", Blaze.View("lookup:tasks", function () { return Spacebars.mustache(view.lookup("tasks")); }))); }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "notifications"); })), "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("notes")); }, (function () { return ["\n      ", HTML.DIV("\n        ", HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); })), "\n        ", Blaze.Unless(function () { return Spacebars.call(view.lookup("read")); }, (function () { return HTML.BUTTON({type: "button", "class": "js-read-note", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "markRead"); })); })), "\n      "), "\n    "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n  ")]; }));

Template.__checkName("enterpriseProjects");
Template["enterpriseProjects"] = new Template("Template.enterpriseProjects", (function () { var view = this; return [HTML.FORM({"class": "epm-form js-create-project"}, "\n    ", HTML.DIV({"class": "epm-row"}, "\n      ", HTML.LABEL(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "name"); }), HTML.Raw("<input name=\"name\" required=\"\">")), "\n      ", HTML.LABEL(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "code"); }), HTML.Raw("<input name=\"code\" required=\"\">")), "\n      ", HTML.LABEL(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status"); }), "\n        ", HTML.SELECT({name: "status"}, "\n          ", HTML.OPTION({value: "planning"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-planning"); })), "\n          ", HTML.OPTION({value: "active"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-active"); })), "\n          ", HTML.OPTION({value: "on_hold"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-on_hold"); })), "\n          ", HTML.OPTION({value: "completed"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-completed"); })), "\n          ", HTML.OPTION({value: "cancelled"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-cancelled"); })), "\n        "), "\n      "), "\n      ", HTML.LABEL(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "budget"); }), HTML.Raw("<input name=\"budget\" type=\"number\" value=\"0\">")), "\n      ", HTML.LABEL(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "start"); }), HTML.Raw("<input name=\"startAt\" type=\"date\" required=\"\">")), "\n      ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "create"); })), "\n    "), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.TABLE("\n      ", HTML.THEAD(HTML.TR(HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "code"); })), HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "name"); })), HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status"); })), HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "progress"); })))), "\n      ", HTML.TBODY("\n        ", Blaze.Each(function () { return Spacebars.call(view.lookup("projects")); }, (function () { return ["\n          ", HTML.TR("\n            ", HTML.TD(HTML.BUTTON({type: "button", "class": "js-open-project", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:code", function () { return Spacebars.mustache(view.lookup("code")); }))), "\n            ", HTML.TD({"class": "epm-bidi"}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })), HTML.TD(HTML.SPAN({"class": "epm-status"}, Blaze.View("lookup:statusLabel", function () { return Spacebars.mustache(view.lookup("statusLabel"), view.lookup("status")); }))), HTML.TD(Blaze.View("lookup:progress", function () { return Spacebars.mustache(view.lookup("progress")); }), "%"), "\n          "), "\n        "]; }), (function () { return HTML.TR(HTML.TD({colspan: "4"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); }))); })), "\n      "), "\n    "), "\n  ")]; }));

Template.__checkName("enterpriseProject");
Template["enterpriseProject"] = new Template("Template.enterpriseProject", (function () { var view = this; return Spacebars.With(function () { return Spacebars.call(view.lookup("project")); }, (function () { return ["\n    ", HTML.DIV({"class": "epm-toolbar"}, "\n      ", HTML.H2(HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })), " — ", Blaze.View("lookup:code", function () { return Spacebars.mustache(view.lookup("code")); })), "\n      ", HTML.DIV({"class": "epm-row"}, "\n        ", HTML.BUTTON({type: "button", "class": "js-open-section", "data-section": "gantt", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "gantt"); })), "\n        ", HTML.BUTTON({type: "button", "class": "js-open-section", "data-section": "lom", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "lom"); })), "\n        ", HTML.BUTTON({type: "button", "class": "js-archive", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "archive"); })), "\n        ", HTML.BUTTON({type: "button", "class": "js-copy", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "copy"); })), "\n      "), "\n    "), "\n    ", HTML.FORM({"class": "epm-form js-save-project"}, "\n      ", HTML.INPUT({type: "hidden", name: "_id", value: (function () { return Spacebars.mustache(view.lookup("_id")); })}), "\n      ", HTML.DIV({"class": "epm-grid-form"}, "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "name"); }), HTML.INPUT({name: "name", value: (function () { return Spacebars.mustache(view.lookup("name")); })})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status"); }), "\n          ", HTML.SELECT({name: "status"}, "\n            ", HTML.OPTION({value: "planning", selected: (function () { return Spacebars.mustache(view.lookup("isStatus"), "planning"); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-planning"); })), "\n            ", HTML.OPTION({value: "active", selected: (function () { return Spacebars.mustache(view.lookup("isStatus"), "active"); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-active"); })), "\n            ", HTML.OPTION({value: "on_hold", selected: (function () { return Spacebars.mustache(view.lookup("isStatus"), "on_hold"); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-on_hold"); })), "\n            ", HTML.OPTION({value: "completed", selected: (function () { return Spacebars.mustache(view.lookup("isStatus"), "completed"); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-completed"); })), "\n            ", HTML.OPTION({value: "cancelled", selected: (function () { return Spacebars.mustache(view.lookup("isStatus"), "cancelled"); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-cancelled"); })), "\n          "), "\n        "), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "progress"); }), HTML.INPUT({name: "progress", type: "number", min: "0", max: "100", value: (function () { return Spacebars.mustache(view.lookup("progress")); })})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "budget"); }), HTML.INPUT({name: "budget", type: "number", value: (function () { return Spacebars.mustache(view.lookup("budget")); })})), "\n        ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "save"); })), "\n      "), "\n    "), "\n    ", HTML.DIV({"class": "epm-card"}, "\n      ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "boards"); })), "\n      ", HTML.FORM({"class": "js-link-board epm-grid-form"}, "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "boardId"); }), HTML.INPUT({name: "boardId", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "boardIdHint"); }), required: ""})), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "link"); })), "\n      "), "\n      ", HTML.UL({"class": "epm-people"}, "\n        ", Blaze.Each(function () { return Spacebars.call(view.lookup("linkedBoards")); }, (function () { return HTML.LI(HTML.A({href: (function () { return ["/b/", Spacebars.mustache(view.lookup("_id"))]; })}, Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); }))); }), (function () { return HTML.LI({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n      "), "\n    "), "\n    ", HTML.DIV({"class": "epm-card"}, "\n      ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "members"); })), "\n      ", HTML.FORM({"class": "js-add-member epm-row"}, "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "members"); }), "\n          ", HTML.SELECT({name: "userId"}, Blaze.Each(function () { return Spacebars.call(view.lookup("users")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:username", function () { return Spacebars.mustache(view.lookup("username")); })); }))), "\n        "), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "add"); })), "\n      "), "\n      ", HTML.UL({"class": "epm-people"}, Blaze.Each(function () { return Spacebars.call(view.lookup("memberNames")); }, (function () { return HTML.LI(Blaze.View("lookup:.", function () { return Spacebars.mustache(view.lookup(".")); })); }), (function () { return HTML.LI({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); }))), "\n    "), "\n    ", HTML.FORM({"class": "epm-form js-create-task"}, "\n      ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "tasks"); })), "\n      ", HTML.DIV({"class": "epm-grid-form"}, "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "name"); }), HTML.INPUT({name: "title", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "name"); }), required: ""})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "duration"); }), HTML.INPUT({name: "durationDays", type: "number", min: "0", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "duration"); })})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "start"); }), HTML.INPUT({name: "startAt", type: "date"})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "kind"); }), "\n          ", HTML.SELECT({name: "kind"}, "\n            ", HTML.OPTION({value: "task"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "task"); })), "\n            ", HTML.OPTION({value: "milestone"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "milestone"); })), "\n          "), "\n        "), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status"); }), "\n          ", HTML.SELECT({name: "status"}, "\n            ", HTML.OPTION({value: "backlog"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-backlog"); })), "\n            ", HTML.OPTION({value: "todo"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-todo"); })), "\n            ", HTML.OPTION({value: "in_progress"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-in_progress"); })), "\n            ", HTML.OPTION({value: "in_review"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-in_review"); })), "\n            ", HTML.OPTION({value: "testing"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-testing"); })), "\n            ", HTML.OPTION({value: "done"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "status-done"); })), "\n          "), "\n        "), "\n        ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "create"); })), "\n      "), "\n    "), "\n    ", HTML.DIV({"class": "epm-kanban"}, "\n      ", Blaze.Each(function () { return Spacebars.call(view.lookup("columns")); }, (function () { return ["\n        ", HTML.DIV({"class": "epm-column", "data-status": (function () { return Spacebars.mustache(view.lookup("id")); })}, "\n          ", HTML.STRONG(Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); })), "\n          ", Blaze.Each(function () { return Spacebars.call(view.lookup("tasks")); }, (function () { return ["\n            ", HTML.ARTICLE({"class": "epm-task js-select-task", draggable: "true", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, "\n              ", HTML.DIV({"class": "epm-bidi"}, Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); }), " ", Blaze.If(function () { return Spacebars.call(view.lookup("parentTaskId")); }, (function () { return HTML.SPAN({"class": "epm-muted"}, "· ", Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "subtask"); })); }))), "\n              ", HTML.DIV({"class": "epm-muted"}, Blaze.View("lookup:labelsText", function () { return Spacebars.mustache(view.lookup("labelsText")); }), " · ", Blaze.View("lookup:spentMinutes", function () { return Spacebars.mustache(view.lookup("spentMinutes")); }), " ", Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "spent"); })), "\n              ", Blaze.Each(function () { return Spacebars.call(view.lookup("checklist")); }, (function () { return HTML.DIV(Blaze.If(function () { return Spacebars.call(view.lookup("done")); }, (function () { return HTML.SPAN({"class": "epm-check"}, "✓"); }), (function () { return HTML.SPAN({"class": "epm-check"}, "○"); })), " ", Blaze.View("lookup:text", function () { return Spacebars.mustache(view.lookup("text")); })); })), "\n            "), "\n          "]; })), "\n        "), "\n      "]; })), "\n    "), "\n    ", Spacebars.With(function () { return Spacebars.call(view.lookup("selectedTask")); }, (function () { return ["\n      ", HTML.FORM({"class": "epm-form js-save-task"}, "\n        ", HTML.H3(Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); })), "\n        ", HTML.INPUT({type: "hidden", name: "_id", value: (function () { return Spacebars.mustache(view.lookup("_id")); })}), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "labels"); }), HTML.INPUT({name: "labels", value: (function () { return Spacebars.mustache(view.lookup("labelsText")); }), placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "labels"); })})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "spent"); }), HTML.INPUT({name: "spentMinutes", type: "number", min: "0", value: (function () { return Spacebars.mustache(view.lookup("spentMinutes")); })})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "checklist"); }), HTML.TEXTAREA({name: "checklist", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "checklist"); }), value: (function () { return Spacebars.mustache(view.lookup("checklistText")); })})), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "subtask"); }), HTML.INPUT({name: "subtask", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "name"); })})), "\n        ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "save"); })), "\n      "), "\n    "]; })), "\n  "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })); }));

Template.__checkName("enterpriseGantt");
Template["enterpriseGantt"] = new Template("Template.enterpriseGantt", (function () { var view = this; return Blaze.Unless(function () { return Spacebars.call(view.lookup("project")); }, (function () { return ["\n    ", HTML.DIV({"class": "epm-card"}, "\n      ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "gantt"); })), "\n      ", Blaze.Each(function () { return Spacebars.call(view.lookup("projects")); }, (function () { return ["\n        ", HTML.BUTTON({type: "button", "class": "js-pick-project", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })), " — ", Blaze.View("lookup:code", function () { return Spacebars.mustache(view.lookup("code")); })), "\n      "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n    "), "\n  "]; }), (function () { return ["\n    ", HTML.DIV({"class": "epm-card"}, "\n      ", HTML.DIV({"class": "epm-toolbar"}, "\n        ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "gantt"); }), " — ", HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:project.name", function () { return Spacebars.mustache(Spacebars.dot(view.lookup("project"), "name")); }))), "\n        ", HTML.DIV({"class": "epm-row"}, "\n          ", HTML.BUTTON({type: "button", "class": "js-zoom", "data-zoom": "day"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "day"); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-zoom", "data-zoom": "week"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "week"); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-zoom", "data-zoom": "month"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "month"); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-zoom", "data-zoom": "year"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "year"); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-baseline"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "baseline"); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-reconcile"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "syncCards"); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-gantt-export", "data-format": "xlsx"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "excel"); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-gantt-export", "data-format": "pdf"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "pdf"); })), "\n        "), "\n      "), "\n      ", HTML.FORM({"class": "js-dependency epm-grid-form"}, "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "predecessor"); }), HTML.SELECT({name: "predecessorId"}, Blaze.Each(function () { return Spacebars.call(view.lookup("tasks")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); })); })))), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "dependency"); }), HTML.SELECT({name: "type"}, HTML.OPTION("FS"), HTML.OPTION("SS"), HTML.OPTION("FF"), HTML.OPTION("SF"))), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "successor"); }), HTML.SELECT({name: "successorId"}, Blaze.Each(function () { return Spacebars.call(view.lookup("tasks")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); })); })))), "\n        ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "lag"); }), HTML.INPUT({name: "lagDays", type: "number", value: "0"})), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "dependency"); })), "\n      "), "\n      ", Blaze.If(function () { return Spacebars.call(view.lookup("hasChart")); }, (function () { return ["\n        ", HTML.DIV({"class": "epm-gantt"}, "\n          ", HTML.DIV({"class": "epm-gantt-names"}, "\n            ", HTML.DIV({"class": "epm-gantt-name epm-gantt-head"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "tasks"); })), "\n            ", Blaze.Each(function () { return Spacebars.call(view.lookup("bars")); }, (function () { return HTML.DIV({"class": "epm-gantt-name epm-bidi"}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); }), " ", Blaze.If(function () { return Spacebars.call(view.lookup("critical")); }, (function () { return HTML.EM(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "critical"); })); }))); })), "\n          "), "\n          ", HTML.DIV({"class": "epm-gantt-scroll"}, "\n            ", HTML.DIV({"class": "epm-gantt-scale", style: (function () { return Spacebars.mustache(view.lookup("scaleStyle")); })}, "\n              ", Blaze.Each(function () { return Spacebars.call(view.lookup("ticks")); }, (function () { return HTML.SPAN({"class": "epm-gantt-tick", style: (function () { return Spacebars.mustache(view.lookup("tickStyle")); })}, Blaze.View("lookup:label", function () { return Spacebars.mustache(view.lookup("label")); })); })), "\n            "), "\n            ", HTML.DIV({"class": "epm-gantt-canvas", style: (function () { return Spacebars.mustache(view.lookup("scaleStyle")); })}, "\n              ", Blaze.Each(function () { return Spacebars.call(view.lookup("bars")); }, (function () { return ["\n                ", HTML.DIV({"class": "epm-gantt-track"}, "\n                  ", Blaze.If(function () { return Spacebars.call(view.lookup("milestone")); }, (function () { return [HTML.DIV({"class": "epm-gantt-milestone", style: (function () { return Spacebars.mustache(view.lookup("barStyle")); }), title: (function () { return Spacebars.mustache(view.lookup("startAt")); })}), "\n                  "]; }), (function () { return HTML.DIV({"class": (function () { return Spacebars.mustache(view.lookup("barClass")); }), "data-id": (function () { return Spacebars.mustache(view.lookup("id")); }), style: (function () { return Spacebars.mustache(view.lookup("barStyle")); }), title: (function () { return Spacebars.mustache(view.lookup("startAt")); })}); })), "\n                "), "\n              "]; })), "\n              ", HTML.SVG({"class": "epm-gantt-links", style: (function () { return Spacebars.mustache(view.lookup("svgStyle")); })}, "\n                ", Blaze.Each(function () { return Spacebars.call(view.lookup("arrows")); }, (function () { return HTML.PATH({d: (function () { return Spacebars.mustache(view.lookup("d")); }), "class": (function () { return Spacebars.mustache(view.lookup("arrowClass")); })}); })), "\n              "), "\n            "), "\n          "), "\n        "), "\n      "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n      ", Blaze.If(function () { return Spacebars.call(Spacebars.dot(view.lookup("variance"), "length")); }, (function () { return ["\n        ", HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "baseline"); }), "\n          ", Blaze.Each(function () { return Spacebars.call(view.lookup("variance")); }, (function () { return HTML.SPAN(" ", Blaze.View("lookup:id", function () { return Spacebars.mustache(view.lookup("id")); }), ": ", Blaze.View("lookup:startVariance", function () { return Spacebars.mustache(view.lookup("startVariance")); }), "d"); })), "\n        "), "\n      "]; })), "\n    "), "\n  "]; })); }));

Template.__checkName("enterpriseLom");
Template["enterpriseLom"] = new Template("Template.enterpriseLom", (function () { var view = this; return Blaze.Unless(function () { return Spacebars.call(view.lookup("project")); }, (function () { return ["\n    ", HTML.DIV({"class": "epm-card"}, "\n      ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "lom"); })), "\n      ", Blaze.Each(function () { return Spacebars.call(view.lookup("projects")); }, (function () { return ["\n        ", HTML.BUTTON({type: "button", "class": "js-pick-project", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })), " — ", Blaze.View("lookup:code", function () { return Spacebars.mustache(view.lookup("code")); })), "\n      "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n    "), "\n  "]; }), (function () { return ["\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "lom"); }), " — ", HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:project.name", function () { return Spacebars.mustache(Spacebars.dot(view.lookup("project"), "name")); }))), "\n    ", HTML.FORM({"class": "js-lom-template epm-grid-form"}, "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "lom"); }), "\n        ", HTML.SELECT({name: "templateKey"}, Blaze.Each(function () { return Spacebars.call(view.lookup("templates")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("key")); })}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })); }))), "\n      "), "\n      ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "create"); })), "\n    "), "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("lists")); }, (function () { return ["\n      ", HTML.H3(Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })), "\n      ", HTML.FORM({"class": "js-lom-item", "data-list": (function () { return Spacebars.mustache(view.lookup("_id")); })}, "\n        ", HTML.TABLE({"class": "epm-sheet"}, "\n          ", HTML.THEAD("\n            ", HTML.TR(HTML.TH("#"), HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "name"); })), HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "quantity"); })), HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "unitPrice"); })), HTML.TH(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "total"); }))), "\n          "), "\n          ", HTML.TBODY("\n            ", Blaze.Each(function () { return Spacebars.call(view.lookup("items")); }, (function () { return ["\n              ", HTML.TR("\n                ", HTML.TD(Blaze.View("lookup:itemNumber", function () { return Spacebars.mustache(view.lookup("itemNumber")); })), "\n                ", HTML.TD({"class": "epm-bidi"}, Blaze.View("lookup:equipmentName", function () { return Spacebars.mustache(view.lookup("equipmentName")); })), "\n                ", HTML.TD(Blaze.View("lookup:quantity", function () { return Spacebars.mustache(view.lookup("quantity")); })), "\n                ", HTML.TD(Blaze.View("lookup:unitPrice", function () { return Spacebars.mustache(view.lookup("unitPrice")); })), "\n                ", HTML.TD(Blaze.View("lookup:totalPrice", function () { return Spacebars.mustache(view.lookup("totalPrice")); })), "\n              "), "\n            "]; })), "\n            ", HTML.TR("\n              ", HTML.TD(HTML.INPUT({name: "itemNumber", placeholder: "#", required: ""})), "\n              ", HTML.TD(HTML.INPUT({name: "equipmentName", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "name"); }), required: ""})), "\n              ", HTML.TD(HTML.INPUT({name: "quantity", type: "number", min: "0", placeholder: "1", required: ""})), "\n              ", HTML.TD(HTML.INPUT({name: "unitPrice", type: "number", min: "0", placeholder: "0"})), "\n              ", HTML.TD(HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "save"); }))), "\n            "), "\n          "), "\n        "), "\n      "), "\n      ", HTML.DIV({"class": "epm-row"}, "\n        ", Blaze.Each(function () { return Spacebars.call(view.lookup("formats")); }, (function () { return HTML.BUTTON({type: "button", "class": "js-lom-export", "data-list": (function () { return Spacebars.mustache(Spacebars.dot(view.lookup(".."), "_id")); }), "data-format": (function () { return Spacebars.mustache(view.lookup(".")); })}, Blaze.View("lookup:.", function () { return Spacebars.mustache(view.lookup(".")); })); })), "\n      "), "\n      ", HTML.FORM({"class": "js-lom-import", "data-list": (function () { return Spacebars.mustache(view.lookup("_id")); })}, "\n        ", HTML.LABEL({"class": "epm-file"}, "\n          ", HTML.INPUT({"class": "epm-file-input", type: "file", name: "file", accept: ".csv,.xlsx,text/csv"}), "\n          ", HTML.SPAN(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "chooseFile"); })), "\n        "), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "mapColumns"); })), "\n      "), "\n    "]; })), "\n    ", Blaze.If(function () { return Spacebars.call(Spacebars.dot(view.lookup("importColumns"), "length")); }, (function () { return ["\n      ", HTML.FORM({"class": "epm-form js-lom-map"}, "\n        ", HTML.H4(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "mapColumns"); })), "\n        ", Blaze.Each(function () { return Spacebars.call(view.lookup("importColumns")); }, (function () { return ["\n          ", HTML.LABEL(Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); }), "\n            ", HTML.SELECT({name: (function () { return ["map-", Spacebars.mustache(view.lookup("index"))]; })}, "\n              ", HTML.OPTION({value: ""}, "—"), "\n              ", Blaze.Each(function () { return Spacebars.call(view.lookup("fields")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("key")); }), selected: (function () { return Spacebars.mustache(view.lookup("selected")); })}, Blaze.View("lookup:label", function () { return Spacebars.mustache(view.lookup("label")); })); })), "\n            "), "\n          "), "\n        "]; })), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "import"); })), "\n        ", HTML.PRE({"class": "epm-muted"}, Blaze.View("lookup:preview", function () { return Spacebars.mustache(view.lookup("preview")); })), "\n      "), "\n    "]; })), "\n  "), "\n  "]; })); }));

Template.__checkName("enterpriseChat");
Template["enterpriseChat"] = new Template("Template.enterpriseChat", (function () { var view = this; return HTML.DIV({"class": "epm-chat"}, "\n    ", HTML.ASIDE({"class": "epm-card"}, "\n      ", HTML.FORM({"class": "js-new-chat"}, "\n        ", HTML.INPUT({name: "title", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "name"); })}), "\n        ", HTML.SELECT({name: "userId"}, Blaze.Each(function () { return Spacebars.call(view.lookup("users")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:username", function () { return Spacebars.mustache(view.lookup("username")); })); }))), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "create"); })), "\n      "), "\n      ", Blaze.Each(function () { return Spacebars.call(view.lookup("conversations")); }, (function () { return ["\n        ", HTML.BUTTON({type: "button", "class": (function () { return ["js-open-chat ", Spacebars.mustache(view.lookup("chatActive"))]; }), "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, "\n          ", HTML.SPAN({"class": "epm-avatar"}, Blaze.View("lookup:initial", function () { return Spacebars.mustache(view.lookup("initial")); })), "\n          ", HTML.SPAN({"class": "epm-bidi"}, Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); })), "\n          ", HTML.SPAN({"class": "epm-muted"}, Blaze.View("lookup:kindLabel", function () { return Spacebars.mustache(view.lookup("kindLabel")); })), "\n        "), "\n      "]; })), "\n      ", HTML.P({"class": "epm-muted"}, Blaze.View("lookup:connectionLabel", function () { return Spacebars.mustache(view.lookup("connectionLabel")); }), " ", Blaze.If(function () { return Spacebars.call(view.lookup("typing")); }, (function () { return ["· ", Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "typing"); })]; }))), "\n    "), "\n    ", HTML.DIV({"class": "epm-card"}, "\n      ", HTML.DIV({"class": "epm-messages"}, "\n        ", Blaze.Each(function () { return Spacebars.call(view.lookup("messages")); }, (function () { return ["\n          ", HTML.ARTICLE({"class": (function () { return Spacebars.mustache(view.lookup("messageClass")); })}, "\n            ", HTML.SPAN({"class": "epm-avatar"}, Blaze.View("lookup:initial", function () { return Spacebars.mustache(view.lookup("initial")); })), "\n            ", HTML.DIV({"class": "epm-bubble"}, "\n              ", Blaze.If(function () { return Spacebars.call(view.lookup("replySnapshot")); }, (function () { return HTML.BLOCKQUOTE({"class": "epm-muted"}, Blaze.View("lookup:replySnapshot.text", function () { return Spacebars.mustache(Spacebars.dot(view.lookup("replySnapshot"), "text")); })); })), "\n              ", Blaze.If(function () { return Spacebars.call(view.lookup("forwardSnapshot")); }, (function () { return HTML.BLOCKQUOTE({"class": "epm-muted"}, Blaze.View("lookup:forwardSnapshot.text", function () { return Spacebars.mustache(Spacebars.dot(view.lookup("forwardSnapshot"), "text")); })); })), "\n              ", HTML.DIV({"class": "epm-bidi"}, Blaze.View("lookup:text", function () { return Spacebars.mustache(view.lookup("text")); })), "\n              ", Blaze.Each(function () { return Spacebars.call(view.lookup("attachments")); }, (function () { return ["\n                ", Blaze.If(function () { return Spacebars.call(view.lookup("audio")); }, (function () { return HTML.AUDIO({controls: "", src: (function () { return Spacebars.mustache(view.lookup("audioUrl")); })}); }), (function () { return HTML.SPAN(Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })); })), "\n              "]; })), "\n              ", HTML.TIME(Blaze.View("lookup:createdAt", function () { return Spacebars.mustache(view.lookup("createdAt")); })), "\n            "), "\n            ", HTML.DIV({"class": "epm-row"}, "\n              ", HTML.BUTTON({type: "button", "class": "js-reply", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "reply"); })), "\n              ", HTML.BUTTON({type: "button", "class": "js-forward", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "forward"); })), "\n              ", HTML.BUTTON({type: "button", "class": "js-react", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, "\ud83d\udc4d"), "\n              ", HTML.BUTTON({type: "button", "class": "js-pin", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "pin"); })), "\n            "), "\n          "), "\n        "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n      "), "\n      ", Blaze.If(function () { return Spacebars.call(view.lookup("replyTo")); }, (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "reply"); }), ": ", Blaze.View("lookup:replyTo", function () { return Spacebars.mustache(view.lookup("replyTo")); })); })), "\n      ", Blaze.If(function () { return Spacebars.call(view.lookup("forwardId")); }, (function () { return ["\n        ", HTML.FORM({"class": "js-forward-to epm-row"}, "\n          ", HTML.SELECT({name: "conversationId"}, Blaze.Each(function () { return Spacebars.call(view.lookup("conversations")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:title", function () { return Spacebars.mustache(view.lookup("title")); })); }))), "\n          ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "forward"); })), "\n        "), "\n      "]; })), "\n      ", HTML.FORM({"class": "js-send epm-composer"}, "\n        ", HTML.LABEL({"class": "epm-file"}, "\n          ", HTML.Raw("<input class=\"epm-file-input\" type=\"file\" name=\"file\">"), "\n          ", HTML.SPAN(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "chooseFile"); })), "\n        "), "\n        ", HTML.INPUT({name: "text", autocomplete: "off", required: "", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "body"); })}), "\n        ", HTML.BUTTON({type: "button", "class": "js-voice"}, Blaze.View("lookup:voiceLabel", function () { return Spacebars.mustache(view.lookup("voiceLabel")); })), "\n        ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "send"); })), "\n      "), "\n    "), "\n  "); }));

Template.__checkName("enterpriseLetters");
Template["enterpriseLetters"] = new Template("Template.enterpriseLetters", (function () { var view = this; return [HTML.FORM({"class": "epm-form js-new-letter"}, "\n    ", HTML.H2(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "letters"); })), "\n    ", HTML.DIV({"class": "epm-grid-form"}, "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "direction"); }), "\n        ", HTML.SELECT({name: "direction", "class": "js-letter-direction"}, "\n          ", HTML.OPTION({value: "outgoing"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "outgoing"); })), "\n          ", HTML.OPTION({value: "incoming"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "incoming"); })), "\n        "), "\n      "), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "subject"); }), HTML.Raw("<input name=\"subject\" required=\"\">")), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "externalSender"); }), HTML.Raw("<input name=\"externalSender\">")), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "externalNumber"); }), HTML.Raw("<input name=\"externalNumber\">")), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "recipients"); }), "\n        ", HTML.SELECT({name: "recipient"}, Blaze.Each(function () { return Spacebars.call(view.lookup("users")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:username", function () { return Spacebars.mustache(view.lookup("username")); })); }))), "\n      "), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "cc"); }), "\n        ", HTML.SELECT({name: "cc"}, HTML.Raw("<option value=\"\"></option>"), Blaze.Each(function () { return Spacebars.call(view.lookup("users")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:username", function () { return Spacebars.mustache(view.lookup("username")); })); }))), "\n      "), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "confidentiality"); }), "\n        ", HTML.SELECT({name: "confidentiality"}, "\n          ", HTML.OPTION({value: "public"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "public"); })), "\n          ", HTML.OPTION({value: "internal", selected: ""}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "internal"); })), "\n          ", HTML.OPTION({value: "confidential"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "confidential"); })), "\n          ", HTML.OPTION({value: "secret"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "secret"); })), "\n        "), "\n      "), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "priority"); }), "\n        ", HTML.SELECT({name: "priority"}, "\n          ", HTML.OPTION({value: "low"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "low"); })), "\n          ", HTML.OPTION({value: "normal", selected: ""}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "normal"); })), "\n          ", HTML.OPTION({value: "high"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "high"); })), "\n          ", HTML.OPTION({value: "urgent"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "urgent"); })), "\n        "), "\n      "), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "department"); }), "\n        ", HTML.SELECT({name: "orgUnitId"}, HTML.Raw("<option value=\"\"></option>"), Blaze.Each(function () { return Spacebars.call(view.lookup("departments")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })); }))), "\n      "), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "due"); }), HTML.Raw("<input name=\"dueAt\" type=\"date\">")), "\n      ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "received"); }), HTML.Raw("<input name=\"receivedAt\" type=\"date\">")), "\n      ", HTML.LABEL({"class": "epm-file"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "attachment"); }), "\n        ", HTML.Raw("<input class=\"epm-file-input\" type=\"file\" name=\"file\">"), "\n        ", HTML.SPAN(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "chooseFile"); })), "\n      "), "\n    "), "\n    ", HTML.LABEL({"class": "epm-field"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "body"); }), HTML.TEXTAREA({name: "body", required: ""})), "\n    ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "create"); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("letters")); }, (function () { return ["\n      ", HTML.ARTICLE("\n        ", HTML.BUTTON({type: "button", "class": "js-open-letter", "data-id": (function () { return Spacebars.mustache(view.lookup("_id")); })}, HTML.STRONG(Blaze.View("lookup:number", function () { return Spacebars.mustache(view.lookup("number")); })), " ", Blaze.View("lookup:subject", function () { return Spacebars.mustache(view.lookup("subject")); })), "\n        ", HTML.SPAN({"class": "epm-status"}, Blaze.View("lookup:statusLabel", function () { return Spacebars.mustache(view.lookup("statusLabel"), view.lookup("status")); })), "\n      "), "\n    "]; }), (function () { return HTML.P(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n  "), "\n  ", Spacebars.With(function () { return Spacebars.call(view.lookup("current")); }, (function () { return ["\n    ", HTML.DIV({"class": "epm-card"}, "\n      ", HTML.H3(Blaze.View("lookup:subject", function () { return Spacebars.mustache(view.lookup("subject")); })), "\n      ", HTML.P(Blaze.View("lookup:body", function () { return Spacebars.mustache(view.lookup("body")); })), "\n      ", Blaze.Each(function () { return Spacebars.call(view.lookup("attachments")); }, (function () { return ["\n        ", HTML.BUTTON({type: "button", "class": "js-letter-file", "data-file": (function () { return Spacebars.mustache(view.lookup("fileId")); }), "data-name": (function () { return Spacebars.mustache(view.lookup("name")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "attachment"); }), ": ", Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); })), "\n      "]; }), (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "attachment"); }), " — ", Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n      ", HTML.DIV({"class": "epm-row"}, "\n        ", Blaze.Each(function () { return Spacebars.call(view.lookup("actions")); }, (function () { return HTML.BUTTON({type: "button", "class": "js-letter-status", "data-status": (function () { return Spacebars.mustache(view.lookup(".")); })}, Blaze.View("lookup:statusLabel", function () { return Spacebars.mustache(view.lookup("statusLabel"), view.lookup(".")); })); })), "\n        ", HTML.BUTTON({type: "button", "class": "js-letter-key"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "signingKey"); })), "\n        ", HTML.BUTTON({type: "button", "class": "js-letter-sign"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "sign"); })), "\n        ", HTML.BUTTON({type: "button", "class": "js-letter-verify"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "verify"); })), "\n      "), "\n      ", HTML.FORM({"class": "js-refer epm-row"}, "\n        ", HTML.SELECT({name: "toUserId"}, Blaze.Each(function () { return Spacebars.call(view.lookup("users")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:username", function () { return Spacebars.mustache(view.lookup("username")); })); }))), "\n        ", HTML.INPUT({name: "instruction", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "instruction"); })}), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "refer"); })), "\n      "), "\n      ", HTML.FORM({"class": "js-reply-letter"}, "\n        ", HTML.TEXTAREA({name: "body", required: ""}), "\n        ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "reply"); })), "\n      "), "\n      ", HTML.PRE(Blaze.View("lookup:verification", function () { return Spacebars.mustache(view.lookup("verification")); })), "\n      ", HTML.OL(Blaze.Each(function () { return Spacebars.call(view.lookup("history")); }, (function () { return HTML.LI(Blaze.View("lookup:seq", function () { return Spacebars.mustache(view.lookup("seq")); }), " ", Blaze.View("lookup:action", function () { return Spacebars.mustache(view.lookup("action")); }), " ", Blaze.View("lookup:hash", function () { return Spacebars.mustache(view.lookup("hash")); })); }))), "\n    "), "\n  "]; }))]; }));

Template.__checkName("enterpriseDocuments");
Template["enterpriseDocuments"] = new Template("Template.enterpriseDocuments", (function () { var view = this; return [HTML.FORM({"class": "epm-form js-upload"}, "\n    ", HTML.LABEL({"class": "epm-file"}, "\n      ", HTML.Raw("<input class=\"epm-file-input\" type=\"file\" name=\"file\" required=\"\">"), "\n      ", HTML.SPAN(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "chooseFile"); })), "\n    "), "\n    ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "create"); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", Blaze.Each(function () { return Spacebars.call(view.lookup("documents")); }, (function () { return ["\n      ", HTML.DIV(Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); }), "\n        ", Blaze.Each(function () { return Spacebars.call(view.lookup("versions")); }, (function () { return ["\n          ", HTML.BUTTON({type: "button", "class": "js-download", "data-file": (function () { return Spacebars.mustache(view.lookup("fileId")); }), "data-name": (function () { return Spacebars.mustache(view.lookup("name")); }), "data-mime": (function () { return Spacebars.mustache(view.lookup("mime")); })}, "v", Blaze.View("lookup:n", function () { return Spacebars.mustache(view.lookup("n")); })), "\n          ", HTML.BUTTON({type: "button", "class": "js-preview", "data-file": (function () { return Spacebars.mustache(view.lookup("fileId")); }), "data-name": (function () { return Spacebars.mustache(view.lookup("name")); }), "data-mime": (function () { return Spacebars.mustache(view.lookup("mime")); })}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "preview"); })), "\n          ", Blaze.Unless(function () { return Spacebars.call(Spacebars.dot(view.lookup("scan"), "scanned")); }, (function () { return HTML.SPAN({"class": "epm-muted"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "notScanned"); })); })), "\n        "]; })), "\n      "), "\n    "]; }), (function () { return HTML.P(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "empty"); })); })), "\n  "), "\n  ", Blaze.If(function () { return Spacebars.call(view.lookup("previewUrl")); }, (function () { return HTML.OBJECT({"class": "epm-card", data: (function () { return Spacebars.mustache(view.lookup("previewUrl")); }), type: (function () { return Spacebars.mustache(view.lookup("previewMime")); }), style: "width:100%;min-height:360px"}); })), "\n  ", Blaze.If(function () { return Spacebars.call(view.lookup("previewText")); }, (function () { return HTML.PRE({"class": "epm-card"}, Blaze.View("lookup:previewText", function () { return Spacebars.mustache(view.lookup("previewText")); })); })), "\n  ", Blaze.If(function () { return Spacebars.call(view.lookup("previewNote")); }, (function () { return HTML.P({"class": "epm-muted"}, Blaze.View("lookup:previewNote", function () { return Spacebars.mustache(view.lookup("previewNote")); })); })), "\n  ", Blaze.If(function () { return Spacebars.call(Spacebars.dot(view.lookup("previewRows"), "length")); }, (function () { return ["\n    ", HTML.TABLE({"class": "epm-sheet"}, HTML.TBODY(Blaze.Each(function () { return Spacebars.call(view.lookup("previewRows")); }, (function () { return HTML.TR(Blaze.Each(function () { return Spacebars.call(view.lookup("cells")); }, (function () { return HTML.TD(Blaze.View("lookup:.", function () { return Spacebars.mustache(view.lookup(".")); })); }))); })))), "\n  "]; }))]; }));

Template.__checkName("enterpriseOrg");
Template["enterpriseOrg"] = new Template("Template.enterpriseOrg", (function () { var view = this; return [HTML.FORM({"class": "epm-form js-department epm-row"}, "\n    ", HTML.INPUT({name: "name", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "name"); }), required: ""}), "\n    ", HTML.INPUT({name: "code", placeholder: (function () { return Spacebars.mustache(view.lookup("t"), "code"); })}), "\n    ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "create"); })), "\n  "), "\n  ", HTML.UL(Blaze.Each(function () { return Spacebars.call(view.lookup("departments")); }, (function () { return HTML.LI(Blaze.View("lookup:name", function () { return Spacebars.mustache(view.lookup("name")); }), " ", HTML.SPAN({"class": "epm-muted"}, Blaze.View("lookup:code", function () { return Spacebars.mustache(view.lookup("code")); }))); }))), "\n  ", HTML.FORM({"class": "epm-form js-import-users"}, "\n    ", HTML.Raw("<p class=\"epm-muted\">username,fullname,email,department,position</p>"), "\n    ", HTML.TEXTAREA({name: "csv", rows: "4", placeholder: "username,fullname,email,department,position"}), "\n    ", HTML.LABEL({"class": "epm-file"}, "\n      ", HTML.Raw("<input class=\"epm-file-input\" type=\"file\" name=\"file\" accept=\".csv,.xlsx,text/csv\">"), "\n      ", HTML.SPAN(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "chooseFile"); })), "\n    "), "\n    ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "import"); })), "\n  "), "\n  ", HTML.FORM({"class": "epm-form js-password epm-row"}, "\n    ", HTML.SELECT({name: "userId"}, Blaze.Each(function () { return Spacebars.call(view.lookup("users")); }, (function () { return HTML.OPTION({value: (function () { return Spacebars.mustache(view.lookup("_id")); })}, Blaze.View("lookup:username", function () { return Spacebars.mustache(view.lookup("username")); })); }))), "\n    ", HTML.Raw("<input name=\"password\" type=\"password\" autocomplete=\"new-password\">"), "\n    ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "save"); })), "\n    ", HTML.Raw("<button type=\"button\" class=\"js-disable\">Disable</button>"), "\n    ", HTML.Raw("<button type=\"button\" class=\"js-logout\">Logout</button>"), "\n  ")]; }));

Template.__checkName("enterpriseReports");
Template["enterpriseReports"] = new Template("Template.enterpriseReports", (function () { var view = this; return [HTML.DIV({"class": "epm-row"}, "\n    ", HTML.Raw("<select class=\"js-report-kind\">\n      <option value=\"project-status\">project-status</option>\n      <option value=\"overdue-tasks\">overdue-tasks</option>\n      <option value=\"user-performance\">user-performance</option>\n      <option value=\"time-spent\">time-spent</option>\n      <option value=\"lom-cost\">lom-cost</option>\n      <option value=\"letters\">letters</option>\n      <option value=\"activity\">activity</option>\n      <option value=\"security\">security</option>\n    </select>"), "\n    ", HTML.BUTTON({type: "button", "class": "js-run-report"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "search"); })), "\n    ", HTML.Raw("<button type=\"button\" class=\"js-export-report\" data-format=\"xlsx\">Excel</button>"), "\n    ", HTML.Raw("<button type=\"button\" class=\"js-export-report\" data-format=\"pdf\">PDF</button>"), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, HTML.TABLE(HTML.TBODY(Blaze.Each(function () { return Spacebars.call(view.lookup("rows")); }, (function () { return HTML.TR(Blaze.Each(function () { return Spacebars.call(view.lookup("cells")); }, (function () { return HTML.TD(Blaze.View("lookup:.", function () { return Spacebars.mustache(view.lookup(".")); })); }))); })))))]; }));

Template.__checkName("enterpriseAdmin");
Template["enterpriseAdmin"] = new Template("Template.enterpriseAdmin", (function () { var view = this; return [HTML.FORM({"class": "epm-form js-general"}, "\n    ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "admin"); })), "\n    ", HTML.LABEL(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "name"); }), HTML.INPUT({name: "orgName", value: (function () { return Spacebars.mustache(Spacebars.dot(view.lookup("settings"), "orgName")); })})), "\n    ", HTML.LABEL("System", HTML.INPUT({name: "systemName", value: (function () { return Spacebars.mustache(Spacebars.dot(view.lookup("settings"), "systemName")); })})), "\n    ", HTML.BUTTON({"class": "primary", type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "save"); })), "\n  "), "\n  ", HTML.FORM({"class": "epm-form js-security"}, "\n    ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "security"); })), "\n    ", HTML.LABEL("Min length", HTML.INPUT({name: "passwordMinLength", type: "number", value: (function () { return Spacebars.mustache(Spacebars.dot(view.lookup("settings"), "passwordMinLength")); })})), "\n    ", HTML.LABEL("IP allow", HTML.INPUT({name: "ipAllow", value: (function () { return Spacebars.mustache(Spacebars.dot(view.lookup("settings"), "ipAllow")); })})), "\n    ", HTML.LABEL("IP deny", HTML.INPUT({name: "ipDeny", value: (function () { return Spacebars.mustache(Spacebars.dot(view.lookup("settings"), "ipDeny")); })})), "\n    ", HTML.LABEL("Rate / min", HTML.INPUT({name: "rateLimitPerMinute", type: "number", value: (function () { return Spacebars.mustache(Spacebars.dot(view.lookup("settings"), "rateLimitPerMinute")); })})), "\n    ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "save"); })), "\n  "), "\n  ", HTML.FORM({"class": "epm-form js-tls"}, "\n    ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "certificate"); })), "\n    ", HTML.TEXTAREA({name: "certPem", placeholder: "certificate PEM"}), "\n    ", HTML.TEXTAREA({name: "keyPem", placeholder: "private key PEM"}), "\n    ", HTML.Raw("<button type=\"submit\">Install</button>"), "\n    ", HTML.Raw("<button type=\"button\" class=\"js-tls-rollback\">Rollback</button>"), "\n    ", HTML.PRE(Blaze.View("lookup:tls", function () { return Spacebars.mustache(view.lookup("tls")); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "monitoring"); })), "\n    ", HTML.Raw("<button type=\"button\" class=\"js-monitor\">Refresh</button>"), "\n    ", HTML.PRE(Blaze.View("lookup:monitor", function () { return Spacebars.mustache(view.lookup("monitor")); })), "\n  "), "\n  ", HTML.DIV({"class": "epm-card"}, "\n    ", HTML.H3(Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "backup"); })), "\n    ", HTML.BUTTON({type: "button", "class": "js-backup"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "backup"); })), "\n    ", HTML.FORM({"class": "js-restore"}, "\n      ", HTML.Raw("<input type=\"file\" name=\"file\" accept=\".bin,application/octet-stream\">"), "\n      ", HTML.Raw("<input name=\"confirm\" placeholder=\"RESTORE\">"), "\n      ", HTML.BUTTON({type: "submit"}, Blaze.View("lookup:t", function () { return Spacebars.mustache(view.lookup("t"), "restore"); })), "\n    "), "\n  "), HTML.Raw("\n  <form class=\"epm-form js-webhook epm-row\">\n    <input name=\"url\" placeholder=\"https://hooks.example.com/wekan\" required=\"\">\n    <button type=\"submit\">Webhook</button>\n  </form>\n  <p class=\"epm-muted\">LDAP, Active Directory, OIDC, SAML and TOTP stay in the WeKan admin panel. This page stores enterprise policy and shows whether those packages are present. Applying a certificate needs a reverse-proxy reload; the private key is never shown again.</p>")]; }));

const SECTIONS = ['dashboard', 'projects', 'gantt', 'lom', 'chat', 'letters', 'documents', 'organization', 'reports', 'admin'];
const TASK_COLUMNS = ['backlog', 'todo', 'in_progress', 'in_review', 'testing', 'done'];
const LOM_FORMATS = ['xlsx', 'xls', 'csv', 'pdf', 'docx', 'ods', 'json', 'xml', 'html', 'txt'];
const LETTER_ACTIONS = {
  draft: ['pending_approval', 'archived'],
  pending_approval: ['sent', 'draft'],
  sent: ['received'],
  received: ['in_progress', 'referred'],
  in_progress: ['referred', 'answered', 'archived'],
  referred: ['in_progress', 'answered', 'archived'],
  answered: ['archived'],
  archived: [],
};
const ZOOM = { day: 32, week: 12, month: 4, year: 1 };

try {
  if (localStorage.getItem('epm-theme') === 'dark') document.documentElement.classList.add('enterprise-theme-dark');
} catch (error) { /* private mode */ }

const shellState = new ReactiveDict();
shellState.setDefault({
  lang: 'fa',
  calendar: 'jalali',
  error: '',
  projects: [],
  project: null,
  tasks: [],
  links: [],
  schedule: null,
  conversations: [],
  messages: [],
  conversationId: '',
  letters: [],
  letter: null,
  letterHistory: [],
  verification: '',
  documents: [],
  departments: [],
  users: [],
  dashboard: null,
  report: null,
  settings: {},
  monitor: '',
  tls: '',
  lom: { lists: [], items: [], templates: [] },
  lomPreview: '',
  transport: 'connecting',
  typing: false,
  zoom: 'day',
  boards: [],
  previewRows: [],
  recording: false,
});

function lang() { return shellState.get('lang') || 'fa'; }
function call(op, args) {
  return new Promise((resolve, reject) => {
    Meteor.call('enterprise.invoke', op, args || {}, (error, result) => (error ? reject(error) : resolve(result)));
  });
}
async function run(op, args) {
  shellState.set('error', '');
  try { return await call(op, args); }
  catch (error) {
    shellState.set('error', (error && (error.reason || error.message)) || 'error');
    throw error;
  }
}
function showDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  if (shellState.get('calendar') === 'jalali') return formatJalaliDate(date, 'YYYY-MM-DD');
  return date.toISOString().slice(0, 10);
}
function dateInputToIso(value) {
  if (!value) return null;
  if (shellState.get('calendar') === 'jalali' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [jy, jm, jd] = value.split('-').map(Number);
    if (jy < 1700) {
      const g = jalaliToGregorian(jy, jm, jd);
      return new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).toISOString();
    }
  }
  return new Date(`${value}T00:00:00Z`).toISOString();
}
function downloadBase64(result, filename) {
  const binary = atob(result.dataBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: result.mime || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || result.filename || `export.${result.extension || 'bin'}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function refreshProjects() {
  shellState.set('projects', await call('projects.list'));
}
async function refreshProject(id) {
  const projects = await call('projects.list');
  shellState.set('projects', projects);
  const project = projects.find(row => row._id === id) || null;
  shellState.set('project', project);
  if (!project) return;
  const listed = await call('tasks.list', { projectId: id });
  shellState.set('tasks', listed.tasks);
  shellState.set('links', listed.links);
  shellState.set('schedule', await call('gantt.schedule', { projectId: id }));
  shellState.set('lom', await call('lom.list', { projectId: id }));
  const titles = await call('boards.titles', { ids: project.boardIds || [] });
  shellState.set('boards', titles);
}

let socket = null;
let socketReady = null;
function chatSocket() {
  if (socket && socket.readyState === WebSocket.OPEN) return Promise.resolve(socket);
  if (socketReady) return socketReady;
  socketReady = new Promise(resolve => {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${location.host}/enterprise-ws`);
    socket = ws;
    ws.onopen = () => {
      const token = localStorage.getItem('Meteor.loginToken');
      ws.send(JSON.stringify({ t: 'auth', token }));
    };
    ws.onmessage = event => {
      const message = JSON.parse(event.data);
      if (message.t === 'auth') {
        shellState.set('transport', message.ok ? 'websocket' : 'ddp');
        resolve(ws);
      }
      if (message.t === 'message' && message.message.conversationId === shellState.get('conversationId')) {
        const rows = shellState.get('messages').filter(row => row._id !== message.message._id);
        shellState.set('messages', rows.concat([message.message]));
        ws.send(JSON.stringify({ t: 'read', messageId: message.message._id }));
      }
      if (message.t === 'typing' && message.conversationId === shellState.get('conversationId')) {
        shellState.set('typing', !!message.on);
      }
      if (message.t === 'presence') shellState.set('typing', shellState.get('typing'));
      if (message.t === 'error') shellState.set('error', message.message || message.code);
    };
    ws.onclose = () => {
      shellState.set('transport', 'ddp');
      socket = null;
      socketReady = null;
    };
  });
  return socketReady;
}

Template.enterpriseShell.onRendered(function onRendered() {
  const theme = document.documentElement.classList.contains('enterprise-theme-dark') ? 'dark' : 'light';
  const themeSelect = this.find('.js-theme');
  const langSelect = this.find('.js-lang');
  const calendarSelect = this.find('.js-calendar');
  if (themeSelect) themeSelect.value = theme;
  if (langSelect) langSelect.value = lang();
  if (calendarSelect) calendarSelect.value = shellState.get('calendar') || 'jalali';
});
Template.enterpriseShell.onCreated(function onCreated() {
  this.autorun(() => {
    const section = FlowRouter.getParam('section') || 'dashboard';
    shellState.set('section', section);
    if (!Meteor.userId()) return;
    const projectId = FlowRouter.getQueryParam('id');
    if ((section === 'project' || section === 'gantt' || section === 'lom') && projectId) {
      refreshProject(projectId).catch(error => shellState.set('error', error.reason || error.message));
    }
    if ((section === 'gantt' || section === 'lom') && !projectId) {
      refreshProjects().catch(error => shellState.set('error', error.reason || error.message));
    }
    if (section === 'dashboard') call('dashboard').then(data => shellState.set('dashboard', data)).catch(error => shellState.set('error', error.reason || error.message));
    if (section === 'projects') refreshProjects().catch(error => shellState.set('error', error.reason || error.message));
    if (section === 'chat') {
      call('chat.list').then(rows => shellState.set('conversations', rows)).catch(error => shellState.set('error', error.reason || error.message));
      chatSocket().catch(() => shellState.set('transport', 'ddp'));
      const conversationId = shellState.get('conversationId');
      if (conversationId) this.subscribe('enterprise.messages', conversationId);
    }
    if (section === 'letters') {
      call('letters.list').then(rows => shellState.set('letters', rows)).catch(error => shellState.set('error', error.reason || error.message));
      call('org.tree').then(tree => shellState.set('departments', tree.departments)).catch(() => {});
    }
    if (section === 'documents') call('documents.list').then(rows => shellState.set('documents', rows)).catch(error => shellState.set('error', error.reason || error.message));
    if (section === 'organization') call('org.tree').then(tree => shellState.set('departments', tree.departments)).catch(error => shellState.set('error', error.reason || error.message));
    if (section === 'admin') {
      call('settings.admin').then(rows => shellState.set('settings', rows)).catch(() => {
        call('settings.get').then(rows => shellState.set('settings', rows)).catch(error => shellState.set('error', error.reason || error.message));
      });
    }
    call('users.directory').then(rows => shellState.set('users', rows)).catch(() => {});
  });
  this.autorun(() => {
    const conversationId = shellState.get('conversationId');
    if (!conversationId) return;
    shellState.set('messages', EnterpriseMessages.find({ conversationId }, { sort: { createdAt: 1 } }).fetch());
  });
});

function helpers(extra) {
  return {
    t(key) { return enterpriseText(lang(), key); },
    statusLabel(code) {
      const key = `status-${code}`;
      const text = enterpriseText(lang(), key);
      return text === key ? String(code || '') : text;
    },
    isStatus(value) { return this.status === value; },
    dir() { return lang() === 'fa' ? 'rtl' : 'ltr'; },
    error() { return shellState.get('error'); },
    users() { return shellState.get('users'); },
    ...extra,
  };
}

Template.enterpriseShell.helpers(helpers({
  sections() { return SECTIONS.map(id => ({ id, active: shellState.get('section') === id })); },
  sectionClass() { return this.active ? 'js-section is-active' : 'js-section'; },
  is(name) { return shellState.get('section') === name; },
  isFa() { return lang() === 'fa'; },
  isEn() { return lang() === 'en'; },
}));

Template.enterpriseShell.events({
  'click .js-section'(event) {
    const section = event.currentTarget.dataset.section;
    const project = shellState.get('project');
    if ((section === 'gantt' || section === 'lom') && project) {
      FlowRouter.go(`/enterprise/${section}?id=${project._id}`);
      return;
    }
    FlowRouter.go(`/enterprise/${section}`);
  },
  'change .epm-file-input'(event) {
    const file = event.target.files && event.target.files[0];
    const span = event.target.parentElement && event.target.parentElement.querySelector('span');
    if (span) span.textContent = file ? file.name : enterpriseText(lang(), 'chooseFile');
  },
  'change .js-lang'(event) { shellState.set('lang', event.target.value); },
  'change .js-theme'(event) {
    document.documentElement.classList.toggle('enterprise-theme-dark', event.target.value === 'dark');
    try { localStorage.setItem('epm-theme', event.target.value); } catch (error) { /* ignore */ }
  },
  'change .js-calendar'(event) { shellState.set('calendar', event.target.value); },
});

Template.enterpriseDashboard.helpers(helpers({
  metrics() {
    const data = shellState.get('dashboard') || {};
    return ['projects', 'projectsActive', 'projectsCompleted', 'projectsOnHold', 'tasksWaiting', 'tasksInProgress', 'tasksDone', 'tasksOverdue', 'myTasks', 'unreadMessages', 'unreadNotifications']
      .map(key => ({ label: enterpriseText(lang(), key), value: data[key] || 0 }));
  },
  progress() {
    return ((shellState.get('dashboard') || {}).projectProgress || []).map(row => {
      const progress = Math.max(0, Math.min(100, Number(row.progress) || 0));
      return {
        ...row,
        progress,
        hasProgress: progress > 0,
        percent: progress,
        progressStyle: `width:${progress}%`,
      };
    });
  },
  letters() { return (shellState.get('dashboard') || {}).recentLetters || []; },
  activity() { return (shellState.get('dashboard') || {}).recentActivity || []; },
  performance() { return (shellState.get('dashboard') || {}).memberPerformance || []; },
  notes() { return (shellState.get('dashboard') || {}).notificationItems || []; },
}));
Template.enterpriseDashboard.events({
  async 'click .js-read-note'(event) {
    await run('notifications.read', { id: event.currentTarget.dataset.id });
    shellState.set('dashboard', await call('dashboard'));
  },
});

Template.enterpriseProjects.helpers(helpers({ projects() { return shellState.get('projects'); } }));
Template.enterpriseProjects.events({
  async 'submit .js-create-project'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    data.budget = Number(data.budget || 0);
    data.startAt = dateInputToIso(data.startAt);
    const project = await run('projects.create', data);
    FlowRouter.go(`/enterprise/project?id=${project._id}`);
  },
  'click .js-open-project'(event) {
    FlowRouter.go(`/enterprise/project?id=${event.currentTarget.dataset.id}`);
  },
});

Template.enterpriseProject.helpers(helpers({
  project() { return shellState.get('project'); },
  columns() {
    const tasks = (shellState.get('tasks') || []).map(task => ({
      ...task,
      labelsText: (task.labels || []).join(', '),
      checklistText: (task.checklist || []).map(item => `${item.done ? '[x] ' : ''}${item.text}`).join('\n'),
    }));
    return TASK_COLUMNS.map(id => ({
      id,
      title: enterpriseText(lang(), `status-${id}`),
      tasks: tasks.filter(task => task.status === id),
    }));
  },
  linkedBoards() {
    const titles = new Map((shellState.get('boards') || []).map(board => [board._id, board.title]));
    return (this.boardIds || []).map(id => ({ _id: id, title: titles.get(id) || id }));
  },
  memberNames() {
    const users = shellState.get('users') || [];
    const byId = new Map(users.map(user => [user._id, user.fullname || user.username || user._id]));
    return (this.memberIds || []).map(id => byId.get(id) || id);
  },
  selectedTask() {
    const id = shellState.get('selectedTaskId');
    const task = (shellState.get('tasks') || []).find(row => row._id === id);
    if (!task) return null;
    return {
      ...task,
      labelsText: (task.labels || []).join(', '),
      checklistText: (task.checklist || []).map(item => `${item.done ? '[x] ' : ''}${item.text}`).join('\n'),
    };
  },
}));
Template.enterpriseProject.events({
  async 'submit .js-save-project'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    data.progress = Number(data.progress || 0);
    data.budget = Number(data.budget || 0);
    await run('projects.update', data);
    await refreshProject(data._id);
  },
  async 'submit .js-link-board'(event) {
    event.preventDefault();
    const project = shellState.get('project');
    const data = Object.fromEntries(new FormData(event.target));
    await run('projects.linkBoard', { projectId: project._id, boardId: data.boardId });
    await refreshProject(project._id);
  },
  async 'submit .js-add-member'(event) {
    event.preventDefault();
    const project = shellState.get('project');
    const data = Object.fromEntries(new FormData(event.target));
    await run('projects.addMember', { projectId: project._id, userId: data.userId });
    await refreshProject(project._id);
  },
  async 'submit .js-create-task'(event) {
    event.preventDefault();
    const project = shellState.get('project');
    const data = Object.fromEntries(new FormData(event.target));
    const milestone = data.kind === 'milestone';
    await run('tasks.upsert', {
      projectId: project._id,
      title: data.title,
      durationDays: milestone ? 0 : Number(data.durationDays || 1),
      milestone,
      status: data.status,
      startAt: dateInputToIso(data.startAt) || project.startAt,
    });
    await refreshProject(project._id);
    event.target.reset();
  },
  'mousedown .epm-task'(event) {
    if (event.button !== 0) return;
    const id = event.currentTarget.dataset.id;
    const startX = event.clientX;
    const startY = event.clientY;
    let moved = false;
    const move = ev => {
      if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) > 6) moved = true;
      document.querySelectorAll('.epm-column.is-drop').forEach(col => col.classList.remove('is-drop'));
      const column = document.elementFromPoint(ev.clientX, ev.clientY);
      const target = column && column.closest ? column.closest('.epm-column') : null;
      if (target) target.classList.add('is-drop');
    };
    const up = async ev => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      document.querySelectorAll('.epm-column.is-drop').forEach(col => col.classList.remove('is-drop'));
      if (!moved) return;
      const hit = document.elementFromPoint(ev.clientX, ev.clientY);
      const column = hit && hit.closest ? hit.closest('.epm-column') : null;
      if (!column) return;
      await run('tasks.status', { taskId: id, status: column.dataset.status });
      await refreshProject(shellState.get('project')._id);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  },
  'dragstart .epm-task'(event) {
    const native = event.originalEvent || event;
    shellState.set('draggingTaskId', event.currentTarget.dataset.id);
    if (native.dataTransfer) {
      native.dataTransfer.setData('text/plain', event.currentTarget.dataset.id);
      native.dataTransfer.effectAllowed = 'move';
    }
  },
  'dragover .epm-column'(event) {
    event.preventDefault();
    event.currentTarget.classList.add('is-drop');
  },
  'dragleave .epm-column'(event) { event.currentTarget.classList.remove('is-drop'); },
  async 'drop .epm-column'(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('is-drop');
    const native = event.originalEvent || event;
    const taskId = (native.dataTransfer && native.dataTransfer.getData('text/plain')) || shellState.get('draggingTaskId');
    shellState.set('draggingTaskId', '');
    if (!taskId) {
      shellState.set('error', 'drop-without-id');
      return;
    }
    await run('tasks.status', { taskId, status: event.currentTarget.dataset.status });
    await refreshProject(shellState.get('project')._id);
  },
  'click .js-select-task'(event) {
    shellState.set('selectedTaskId', event.currentTarget.dataset.id);
  },
  async 'submit .js-save-task'(event) {
    event.preventDefault();
    const project = shellState.get('project');
    const task = (shellState.get('tasks') || []).find(row => row._id === shellState.get('selectedTaskId'));
    const data = Object.fromEntries(new FormData(event.target));
    const checklist = String(data.checklist || '').split('\n').map(line => {
      const done = /^\s*\[x\]\s+/i.test(line);
      const text = line.replace(/^\s*\[x\]\s+/i, '').trim();
      return text ? { text, done } : null;
    }).filter(Boolean);
    await run('tasks.upsert', {
      ...task,
      projectId: project._id,
      labels: String(data.labels || '').split(',').map(item => item.trim()).filter(Boolean),
      spentMinutes: Number(data.spentMinutes || 0),
      checklist,
    });
    if (String(data.subtask || '').trim()) {
      await run('tasks.upsert', {
        projectId: project._id,
        title: data.subtask.trim(),
        parentTaskId: task._id,
        status: task.status,
        durationDays: 1,
        startAt: task.startAt,
      });
    }
    await refreshProject(project._id);
  },
  async 'click .js-archive'(event) {
    await run('projects.archive', { id: event.currentTarget.dataset.id });
    await refreshProject(event.currentTarget.dataset.id);
  },
  async 'click .js-copy'(event) {
    const copy = await run('projects.copy', { id: event.currentTarget.dataset.id });
    FlowRouter.go(`/enterprise/project?id=${copy.project._id}`);
  },
  'click .js-open-section'(event) {
    FlowRouter.go(`/enterprise/${event.currentTarget.dataset.section}?id=${event.currentTarget.dataset.id}`);
  },
});

function ganttModel() {
  const schedule = shellState.get('schedule');
  const tasks = schedule && schedule.schedule && schedule.schedule.tasks || [];
  if (!tasks.length) return null;
  const zoom = ZOOM[shellState.get('zoom')] || 28;
  const min = Math.min(...tasks.map(task => task.earlyStart));
  const max = Math.max(...tasks.map(task => task.earlyStart + Math.max(task.duration || 0, 1)));
  const span = Math.max(1, max - min);
  const width = (span + 1) * zoom;
  const project = shellState.get('project') || {};
  const origin = project.startAt ? new Date(project.startAt) : new Date();
  const step = span > 45 ? 7 : 1;
  const ticks = [];
  for (let day = 0; day <= span; day += step) {
    const date = new Date(origin);
    date.setUTCDate(date.getUTCDate() + min + day);
    const label = shellState.get('calendar') === 'jalali'
      ? formatJalaliDate(date, 'YYYY-MM-DD').slice(-2)
      : String(date.getUTCDate());
    ticks.push({ label, tickStyle: `inset-inline-start:${day * zoom}px` });
  }
  const rowHeight = 40;
  const bars = tasks.map(task => {
    const left = (task.earlyStart - min) * zoom;
    const milestone = !!task.milestone || task.duration === 0;
    return {
      ...task,
      milestone,
      barClass: task.critical ? 'epm-gantt-bar is-critical' : 'epm-gantt-bar',
      barStyle: `inset-inline-start:${left}px;width:${milestone ? 14 : Math.max(12, task.duration * zoom)}px`,
    };
  });
  const index = new Map(tasks.map((task, position) => [task.id, position]));
  const arrows = (shellState.get('links') || []).map(link => {
    const from = index.get(link.predecessorId);
    const to = index.get(link.successorId);
    if (from == null || to == null) return null;
    const start = tasks[from];
    const end = tasks[to];
    const x1 = (start.earlyStart - min + (start.duration || 0)) * zoom;
    const y1 = from * rowHeight + 20;
    const x2 = (end.earlyStart - min) * zoom;
    const y2 = to * rowHeight + 20;
    return {
      d: `M ${x1} ${y1} C ${x1 + 28} ${y1}, ${x2 - 28} ${y2}, ${x2} ${y2}`,
      arrowClass: start.critical && end.critical ? 'is-critical' : '',
    };
  }).filter(Boolean);
  return {
    ticks, bars, arrows,
    scaleStyle: `width:${width}px`,
    svgStyle: `width:${width}px;height:${tasks.length * rowHeight}px`,
  };
}
Template.enterpriseGantt.helpers(helpers({
  project() { return shellState.get('project'); },
  projects() { return shellState.get('projects'); },
  tasks() { return shellState.get('tasks'); },
  ticks() { return (ganttModel() || {}).ticks || []; },
  bars() { return (ganttModel() || {}).bars || []; },
  arrows() { return (ganttModel() || {}).arrows || []; },
  scaleStyle() { return (ganttModel() || {}).scaleStyle || ''; },
  svgStyle() { return (ganttModel() || {}).svgStyle || ''; },
  hasChart() { return ((ganttModel() || {}).bars || []).length > 0; },
  variance() { return (shellState.get('schedule') || {}).variance || []; },
}));
Template.enterpriseGantt.events({
  'click .js-pick-project'(event) {
    FlowRouter.go(`/enterprise/${shellState.get('section')}?id=${event.currentTarget.dataset.id}`);
  },
  'click .js-zoom'(event) { shellState.set('zoom', event.currentTarget.dataset.zoom); },
  async 'submit .js-dependency'(event) {
    event.preventDefault();
    const project = shellState.get('project');
    const data = Object.fromEntries(new FormData(event.target));
    await run('gantt.dependency', { ...data, projectId: project._id, lagDays: Number(data.lagDays || 0) });
    await refreshProject(project._id);
  },
  async 'click .js-baseline'() {
    const project = shellState.get('project');
    await run('gantt.baseline', { projectId: project._id });
    await refreshProject(project._id);
  },
  async 'click .js-reconcile'() {
    const project = shellState.get('project');
    await run('gantt.reconcile', { projectId: project._id });
    await refreshProject(project._id);
  },
  async 'click .js-gantt-export'(event) {
    const project = shellState.get('project');
    const format = event.currentTarget.dataset.format;
    const file = await run('gantt.export', {
      projectId: project._id,
      format,
      lang: lang(),
      calendar: shellState.get('calendar'),
    });
    downloadBase64(file, `${project.code}-gantt.${file.extension}`);
  },
  'mousedown .epm-gantt-bar'(event, template) {
    const project = shellState.get('project');
    const startX = event.clientX;
    const id = event.currentTarget.dataset.id;
    const task = (shellState.get('tasks') || []).find(row => row._id === id);
    const zoom = ZOOM[shellState.get('zoom')] || 12;
    const move = async up => {
      document.removeEventListener('mouseup', move);
      const days = Math.round((up.clientX - startX) / zoom);
      if (!days || !task) return;
      const start = new Date(task.startAt || project.startAt);
      start.setUTCDate(start.getUTCDate() + (lang() === 'fa' ? -days : days));
      await run('gantt.reschedule', { projectId: project._id, taskId: id, startAt: start.toISOString() });
      await refreshProject(project._id);
    };
    document.addEventListener('mouseup', move);
    template.dragging = true;
  },
});

Template.enterpriseLom.helpers(helpers({
  project() { return shellState.get('project'); },
  projects() { return shellState.get('projects'); },
  lists() { return (shellState.get('lom') || {}).lists || []; },
  templates() { return (shellState.get('lom') || {}).templates || []; },
  items() {
    const listId = this._id;
    return ((shellState.get('lom') || {}).items || []).filter(item => item.listId === listId);
  },
  formats() { return LOM_FORMATS; },
  preview() { return shellState.get('lomPreview'); },
  importColumns() {
    const pending = shellState.get('lomImport');
    if (!pending) return [];
    return pending.columns.map(column => ({
      ...column,
      fields: (pending.fields || []).map(field => ({ ...field, selected: field.key === column.guess })),
    }));
  },
}));
Template.enterpriseLom.events({
  'click .js-pick-project'(event) {
    FlowRouter.go(`/enterprise/lom?id=${event.currentTarget.dataset.id}`);
  },
  async 'submit .js-lom-template'(event) {
    event.preventDefault();
    const project = shellState.get('project');
    const data = Object.fromEntries(new FormData(event.target));
    await run('lom.fromTemplate', { projectId: project._id, templateKey: data.templateKey });
    await refreshProject(project._id);
  },
  async 'submit .js-lom-item'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    data.listId = event.currentTarget.dataset.list;
    data.quantity = Number(data.quantity);
    data.unitPrice = Number(data.unitPrice);
    await run('lom.item', data);
    await refreshProject(shellState.get('project')._id);
  },
  async 'click .js-lom-export'(event) {
    const file = await run('lom.export', { listId: event.currentTarget.dataset.list, format: event.currentTarget.dataset.format });
    downloadBase64(file, `lom.${file.extension}`);
  },
  async 'submit .js-lom-import'(event) {
    event.preventDefault();
    const file = event.target.file.files[0];
    if (!file) return;
    const listId = event.currentTarget.dataset.list;
    const payload = { listId };
    if (/\.xlsx$/i.test(file.name)) payload.xlsx = await fileToBase64(file);
    else payload.csv = await file.text();
    const inspected = await run('lom.inspect', payload);
    const guesses = {
      'item number': 'itemNumber', 'equipment name': 'equipmentName', quantity: 'quantity', 'unit price': 'unitPrice',
      'شماره': 'itemNumber', 'نام': 'equipmentName', 'تعداد': 'quantity',
    };
    shellState.set('lomImport', {
      ...payload,
      columns: inspected.columns.map(column => ({
        ...column,
        guess: guesses[column.name.trim().toLowerCase()] || '',
      })),
      fields: inspected.fields,
    });
    shellState.set('lomPreview', `${inspected.rowCount} rows`);
  },
  async 'submit .js-lom-map'(event) {
    event.preventDefault();
    const pending = shellState.get('lomImport');
    if (!pending) return;
    const data = Object.fromEntries(new FormData(event.target));
    const mapping = {};
    pending.columns.forEach(column => {
      const target = data[`map-${column.index}`];
      if (target) mapping[column.name] = target;
    });
    const preview = await run('lom.preview', { ...pending, mapping });
    shellState.set('lomPreview', JSON.stringify({ valid: preview.validCount, errors: preview.errorCount, rows: preview.rows.map(row => row.errors) }));
    if (preview.errorCount) return;
    await run('lom.commit', { token: preview.token });
    shellState.set('lomImport', null);
    await refreshProject(shellState.get('project')._id);
  },
});

Template.enterpriseChat.onCreated(function onCreated() {
  chatSocket().catch(() => shellState.set('transport', 'ddp'));
  this.autorun(() => {
    const messages = shellState.get('messages') || [];
    messages.forEach(message => {
      (message.attachments || []).forEach(file => {
        const audio = /^audio\//.test(file.mime || '') || /\.(webm|ogg|mp3|wav)$/i.test(file.name || '');
        if (!audio || shellState.get(`audio-${file.fileId}`)) return;
        call('files.read', { fileId: file.fileId }).then(data => {
          const binary = atob(data.dataBase64 || '');
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
          const url = URL.createObjectURL(new Blob([bytes], { type: file.mime || 'audio/webm' }));
          shellState.set(`audio-${file.fileId}`, url);
        }).catch(() => {});
      });
    });
  });
});
Template.enterpriseChat.helpers(helpers({
  messages() {
    const me = Meteor.userId();
    const users = shellState.get('users') || [];
    const byId = new Map(users.map(user => [user._id, user.fullname || user.username || '']));
    return (shellState.get('messages') || []).map(message => ({
      ...message,
      mine: message.senderId === me,
      messageClass: message.senderId === me ? 'epm-message is-mine' : 'epm-message',
      createdAt: showDate(message.createdAt),
      initial: (byId.get(message.senderId) || '?').trim().charAt(0) || '?',
      attachments: (message.attachments || []).map(file => ({
        ...file,
        audio: /^audio\//.test(file.mime || '') || /\.(webm|ogg|mp3|wav)$/i.test(file.name || ''),
        audioUrl: shellState.get(`audio-${file.fileId}`) || '',
      })),
    }));
  },
  conversations() {
    const current = shellState.get('conversationId');
    return (shellState.get('conversations') || []).map(row => ({
      ...row,
      title: row.title || enterpriseText(lang(), 'chat'),
      initial: (row.title || '?').trim().charAt(0),
      chatActive: row._id === current ? 'is-active' : '',
    }));
  },
  connectionLabel() { return enterpriseText(lang(), 'connected'); },
  voiceLabel() { return shellState.get('recording') ? enterpriseText(lang(), 'recording') : enterpriseText(lang(), 'voice'); },
  transport() { return shellState.get('transport'); },
  typing() { return shellState.get('typing'); },
  kindLabel() {
    const text = enterpriseText(lang(), this.kind);
    return text === this.kind ? this.kind : text;
  },
  replyTo() { return shellState.get('replyTo'); },
  forwardId() { return shellState.get('forwardId'); },
}));
async function sendChat(text, attachments) {
  const conversationId = shellState.get('conversationId');
  const payload = {
    t: 'send',
    conversationId,
    text,
    attachments: attachments || [],
    replyTo: shellState.get('replyTo') || null,
    forwardedFrom: shellState.get('forwardId') || null,
  };
  shellState.set('replyTo', '');
  shellState.set('forwardId', '');
  if (socket && socket.readyState === WebSocket.OPEN && shellState.get('transport') === 'websocket') {
    socket.send(JSON.stringify(payload));
    return;
  }
  const saved = await run('chat.send', payload);
  shellState.set('messages', (shellState.get('messages') || []).concat([saved]));
}
Template.enterpriseChat.events({
  async 'submit .js-new-chat'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const conversation = await run('chat.create', {
      kind: data.title ? 'group' : 'direct',
      title: data.title || 'Direct',
      participantIds: [data.userId].filter(Boolean),
    });
    shellState.set('conversations', await call('chat.list'));
    shellState.set('conversationId', conversation._id);
    shellState.set('messages', await call('chat.messages', { conversationId: conversation._id }));
  },
  async 'click .js-open-chat'(event) {
    const conversationId = event.currentTarget.dataset.id;
    shellState.set('conversationId', conversationId);
    shellState.set('messages', await call('chat.messages', { conversationId }));
  },
  'input .js-send input[name=text]'() {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ t: 'typing', conversationId: shellState.get('conversationId'), on: true }));
    }
  },
  async 'submit .js-send'(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const file = data.get('file');
    let attachments = [];
    if (file && file.size) {
      const saved = await run('files.save', {
        name: file.name, mime: file.type, dataBase64: await fileToBase64(file),
        purpose: 'chat', conversationId: shellState.get('conversationId'),
      });
      attachments = [{ fileId: saved.fileId, name: saved.name, mime: saved.mime, size: saved.size }];
    }
    const replyId = shellState.get('replyId');
    if (replyId && !attachments.length) {
      const saved = await run('chat.reply', { messageId: replyId, text: data.get('text') });
      shellState.set('messages', (shellState.get('messages') || []).concat([saved]));
    } else await sendChat(data.get('text'), attachments);
    shellState.set('replyId', '');
    shellState.set('replyTo', '');
    event.target.reset();
  },
  async 'click .js-voice'(event, template) {
    if (template.recorder && template.recorder.state === 'recording') {
      template.recorder.stop();
      return;
    }
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      shellState.set('error', 'This browser has no audio recorder');
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = item => chunks.push(item.data);
    recorder.onstop = async () => {
      shellState.set('recording', false);
      stream.getTracks().forEach(track => track.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      const dataBase64 = await fileToBase64(new File([blob], 'voice.webm', { type: blob.type }));
      const saved = await run('files.save', {
        name: 'voice.webm', mime: blob.type || 'audio/webm', dataBase64, purpose: 'chat', conversationId: shellState.get('conversationId'),
      });
      await sendChat('', [{ fileId: saved.fileId, name: 'voice.webm', mime: saved.mime, size: saved.size, kind: 'voice' }]);
    };
    template.recorder = recorder;
    shellState.set('recording', true);
    recorder.start();
    template.voiceTimer = setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 8000);
  },
  'click .js-reply'(event) {
    const message = (shellState.get('messages') || []).find(row => row._id === event.currentTarget.dataset.id);
    shellState.set('replyTo', message ? message.text : event.currentTarget.dataset.id);
    shellState.set('replyId', event.currentTarget.dataset.id);
    shellState.set('forwardId', '');
  },
  'click .js-forward'(event) {
    shellState.set('forwardId', event.currentTarget.dataset.id);
    shellState.set('replyId', '');
  },
  async 'submit .js-forward-to'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const saved = await run('chat.forward', { messageId: shellState.get('forwardId'), conversationId: data.conversationId });
    shellState.set('forwardId', '');
    shellState.set('conversationId', saved.conversationId);
    shellState.set('messages', await call('chat.messages', { conversationId: saved.conversationId }));
  },
  async 'click .js-react'(event) { await run('chat.react', { messageId: event.currentTarget.dataset.id, emoji: '👍' }); },
  async 'click .js-pin'(event) { await run('chat.pin', { messageId: event.currentTarget.dataset.id }); },
});

Template.enterpriseLetters.helpers(helpers({
  departments() { return shellState.get('departments'); },
  letters() { return shellState.get('letters'); },
  current() { return shellState.get('letter'); },
  history() { return shellState.get('letterHistory'); },
  verification() { return shellState.get('verification'); },
  actions() {
    const letter = shellState.get('letter');
    return letter ? (LETTER_ACTIONS[letter.status] || []) : [];
  },
}));
Template.enterpriseLetters.events({
  async 'submit .js-new-letter'(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const file = data.get('file');
    let attachments = [];
    if (file && file.size) {
      const saved = await run('files.save', { name: file.name, mime: file.type || 'application/octet-stream', dataBase64: await fileToBase64(file), purpose: 'letter' });
      attachments = [{ fileId: saved.fileId, name: saved.name, mime: saved.mime, size: saved.size }];
    }
    await run('letters.create', {
      direction: data.get('direction'),
      externalSender: data.get('externalSender'),
      externalNumber: data.get('externalNumber'),
      receivedAt: dateInputToIso(data.get('receivedAt')),
      dueAt: dateInputToIso(data.get('dueAt')),
      subject: data.get('subject'),
      body: data.get('body'),
      recipients: [data.get('recipient')].filter(Boolean),
      cc: [data.get('cc')].filter(Boolean),
      confidentiality: data.get('confidentiality'),
      priority: data.get('priority'),
      orgUnitId: data.get('orgUnitId') || null,
      attachments,
    });
    shellState.set('letters', await call('letters.list'));
    event.target.reset();
  },
  async 'click .js-open-letter'(event) {
    const letter = (shellState.get('letters') || []).find(row => row._id === event.currentTarget.dataset.id);
    shellState.set('letter', letter);
    shellState.set('letterHistory', await call('letters.history', { letterId: letter._id }));
  },
  async 'click .js-letter-status'(event) {
    const letter = shellState.get('letter');
    const updated = await run('letters.transition', { letterId: letter._id, status: event.currentTarget.dataset.status });
    shellState.set('letter', updated);
    shellState.set('letters', await call('letters.list'));
    shellState.set('letterHistory', await call('letters.history', { letterId: letter._id }));
  },
  async 'click .js-letter-key'() { await run('letters.key'); },
  async 'click .js-letter-file'(event) {
    const file = await run('files.read', { fileId: event.currentTarget.dataset.file });
    downloadBase64({ dataBase64: file.dataBase64, mime: file.mime, extension: 'bin' }, event.currentTarget.dataset.name || file.name);
  },
  async 'click .js-letter-sign'() {
    const letter = shellState.get('letter');
    await run('letters.sign', { letterId: letter._id });
    shellState.set('verification', JSON.stringify(await call('letters.verify', { letterId: letter._id })));
  },
  async 'click .js-letter-verify'() {
    const letter = shellState.get('letter');
    shellState.set('verification', JSON.stringify(await call('letters.verify', { letterId: letter._id }), null, 2));
  },
  async 'submit .js-refer'(event) {
    event.preventDefault();
    const letter = shellState.get('letter');
    const data = Object.fromEntries(new FormData(event.target));
    shellState.set('letter', await run('letters.refer', { letterId: letter._id, ...data }));
  },
  async 'submit .js-reply-letter'(event) {
    event.preventDefault();
    const letter = shellState.get('letter');
    const data = Object.fromEntries(new FormData(event.target));
    const result = await run('letters.reply', { letterId: letter._id, body: data.body });
    shellState.set('letter', result.parent);
    shellState.set('letters', await call('letters.list'));
  },
});

Template.enterpriseDocuments.helpers(helpers({
  documents() { return shellState.get('documents'); },
  previewUrl() { return shellState.get('previewUrl'); },
  previewMime() { return shellState.get('previewMime'); },
  previewText() { return shellState.get('previewText'); },
  previewNote() { return shellState.get('previewNote'); },
  previewRows() { return shellState.get('previewRows') || []; },
}));
Template.enterpriseDocuments.events({
  async 'submit .js-upload'(event) {
    event.preventDefault();
    const file = event.target.file.files[0];
    await run('documents.create', { name: file.name, mime: file.type, dataBase64: await fileToBase64(file) });
    shellState.set('documents', await call('documents.list'));
  },
  async 'click .js-download'(event) {
    const file = await run('files.read', { fileId: event.currentTarget.dataset.file });
    downloadBase64({ dataBase64: file.dataBase64, mime: file.mime, extension: 'bin' }, file.name);
  },
  async 'click .js-preview'(event) {
    const file = await run('files.read', { fileId: event.currentTarget.dataset.file });
    const mime = file.mime || event.currentTarget.dataset.mime || '';
    const name = file.name || '';
    shellState.set('previewText', '');
    shellState.set('previewUrl', '');
    shellState.set('previewNote', '');
    shellState.set('previewRows', []);
    if (/\.(docx|xlsx)$/i.test(name)) {
      const preview = await run('files.preview', { fileId: event.currentTarget.dataset.file });
      if (preview.kind === 'pdf' && preview.pdfBase64) {
        const binary = atob(preview.pdfBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'application/pdf' });
        shellState.set('previewMime', 'application/pdf');
        shellState.set('previewUrl', URL.createObjectURL(blob));
        shellState.set('previewNote', enterpriseText(lang(), 'previewFallback'));
      }
      if ((preview.rows || []).length) {
        shellState.set('previewRows', preview.rows.map(row => ({ cells: row })));
      }
      if (preview.text) shellState.set('previewText', preview.text);
      if (preview.kind !== 'pdf') shellState.set('previewNote', enterpriseText(lang(), 'previewTextOnly'));
      return;
    }
    if (/^image\//.test(mime) || mime === 'application/pdf' || /^text\//.test(mime) || /\.(png|jpe?g|gif|webp|pdf|txt|csv)$/i.test(name)) {
      const binary = atob(file.dataBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      if (/^text\//.test(mime) || /\.(txt|csv)$/i.test(name)) {
        shellState.set('previewText', new TextDecoder().decode(bytes));
        return;
      }
      const blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
      shellState.set('previewMime', mime || 'application/pdf');
      shellState.set('previewUrl', URL.createObjectURL(blob));
      return;
    }
    shellState.set('previewNote', 'Preview is available for images, PDF, and text. Download this file to open it.');
  },
});

Template.enterpriseOrg.helpers(helpers({ departments() { return shellState.get('departments'); } }));
Template.enterpriseOrg.events({
  async 'submit .js-department'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    await run('org.department', data);
    const tree = await call('org.tree');
    shellState.set('departments', tree.departments);
  },
  async 'submit .js-import-users'(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const file = data.get('file');
    if (file && file.size && /\.xlsx$/i.test(file.name)) {
      await run('users.import', { xlsx: await fileToBase64(file) });
    } else if (file && file.size) {
      await run('users.import', { csv: await file.text() });
    } else {
      await run('users.import', { csv: data.get('csv') });
    }
    shellState.set('users', await call('users.directory'));
  },
  async 'submit .js-password'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    await run('users.password', data);
  },
  async 'click .js-disable'(event, template) {
    const userId = template.find('.js-password [name=userId]').value;
    await run('users.disable', { userId, disabled: true });
  },
  async 'click .js-logout'(event, template) {
    const userId = template.find('.js-password [name=userId]').value;
    await run('users.logout', { userId });
  },
});

Template.enterpriseReports.helpers(helpers({
  rows() {
    const report = shellState.get('report');
    if (!report) return [];
    return (report.rows || []).map(row => ({ cells: (report.columns || []).map(column => row[column.key]) }));
  },
}));
Template.enterpriseReports.events({
  async 'click .js-run-report'(event, template) {
    const kind = template.find('.js-report-kind').value;
    shellState.set('report', await run('reports.run', {
      kind,
      lang: lang(),
      calendar: shellState.get('calendar'),
    }));
  },
  async 'click .js-export-report'(event, template) {
    const kind = template.find('.js-report-kind').value;
    const file = await run('reports.export', {
      kind,
      format: event.currentTarget.dataset.format,
      lang: lang(),
      calendar: shellState.get('calendar'),
    });
    downloadBase64(file, `${kind}.${file.extension}`);
  },
});

Template.enterpriseAdmin.helpers(helpers({
  settings() { return shellState.get('settings') || {}; },
  monitor() { return shellState.get('monitor'); },
  tls() { return shellState.get('tls'); },
}));
Template.enterpriseAdmin.events({
  async 'submit .js-general'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    shellState.set('settings', await run('settings.update', data));
  },
  async 'submit .js-security'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    data.passwordMinLength = Number(data.passwordMinLength);
    data.rateLimitPerMinute = Number(data.rateLimitPerMinute);
    data.ipAllow = String(data.ipAllow || '').split(',').map(item => item.trim()).filter(Boolean);
    data.ipDeny = String(data.ipDeny || '').split(',').map(item => item.trim()).filter(Boolean);
    await run('settings.update', data);
  },
  async 'submit .js-tls'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const installed = await run('admin.tls.install', data);
    shellState.set('tls', JSON.stringify(installed, null, 2));
    event.target.keyPem.value = '';
  },
  async 'click .js-tls-rollback'() {
    shellState.set('tls', JSON.stringify(await run('admin.tls.rollback'), null, 2));
  },
  async 'click .js-monitor'() {
    shellState.set('monitor', JSON.stringify(await run('admin.monitor'), null, 2));
  },
  async 'click .js-backup'() {
    const file = await run('admin.backup');
    downloadBase64(file, file.filename || 'enterprise-backup.bin');
  },
  async 'submit .js-restore'(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const file = data.get('file');
    await run('admin.restore', { confirm: data.get('confirm'), dataBase64: await fileToBase64(file) });
  },
  async 'submit .js-webhook'(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    await run('admin.webhook', data);
  },
});

export { showDate, dateInputToIso };
