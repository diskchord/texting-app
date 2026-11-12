"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const sources = JSON.parse(fs.readFileSync(0, "utf8"));
const noop = () => {};
const document = {
  activeElement: null,
  documentElement: {},
  querySelectorAll(selector) {
    const attribute = /^\[([^\]]+)\]$/.exec(selector)?.[1];
    return attribute ? els.categoryTabs.filter((tab) => tab.hasAttribute(attribute)) : [];
  },
};

function element() {
  const classes = new Set();
  const attributes = new Map();
  let html = "";
  let text = "";
  return {
    value: "", disabled: false, scrollTop: 0, dataset: {},
    get textContent() { return text; },
    set textContent(value) { text = String(value); html = String(value); },
    get innerHTML() { return html; },
    set innerHTML(value) { html = String(value); text = html.replace(/<[^>]*>/g, ""); },
    setAttribute(name, value) {
      attributes.set(name, String(value));
      if (name.startsWith("data-")) {
        const key = name.slice(5).replace(/-([a-z])/g, (_, char) => char.toUpperCase());
        this.dataset[key] = String(value);
      }
    },
    getAttribute(name) { return attributes.get(name) ?? null; },
    hasAttribute(name) { return attributes.has(name); },
    get title() { return this.getAttribute("title") || ""; },
    set title(value) { this.setAttribute("title", value); },
    classList: {
      toggle(name, active) { if (active) classes.add(name); else classes.delete(name); },
      contains: (name) => classes.has(name),
    },
    focus() { document.activeElement = this; },
  };
}

const els = Object.fromEntries([
  "sharedDraft", "sharedDraftTitle", "sharedDraftText", "sharedDraftNotice", "sharedDraftHint",
  "sharedDraftUse", "sharedDraftDiscard", "messageText", "mediaUrls", "fromNumber",
  "conversationList", "conversationSearch",
].map((key) => [key, element()]));
els.categoryTabs = Array.from(
  sources.markup.matchAll(/<button\b([^>]*\bdata-category="[^"]+"[^>]*)>([\s\S]*?)<\/button>/g),
  ([, attributes, html]) => {
    const tab = element();
    for (const [, name, value] of attributes.matchAll(/([\w-]+)="([^"]*)"/g)) {
      tab.setAttribute(name, value);
    }
    tab.innerHTML = html;
    return tab;
  },
);
Object.defineProperty(els.sharedDraftText, "innerHTML", {
  set() { throw new Error("Shared draft text must never be parsed as HTML"); },
});
els.fromNumber.value = "+15550000001";
els.fromNumber.options = [{ value: els.fromNumber.value }];
const requests = [];
const notifications = [];
const polls = [];
let apiHandler = async () => ({ draft: null });
const context = vm.createContext({
  els, document,
  api: (path, options) => { requests.push({ path, options }); return apiHandler(path, options); },
  toast: (message) => notifications.push(message),
  pollForChanges: async (options) => { polls.push(options); },
  updateMessageCounter: () => app.renderSharedDraft(),
  renderUploadedMedia: () => app.renderSharedDraft(),
  selectFromNumber: (value) => { els.fromNumber.value = value; },
  normalizeDraftPhone: (value) => String(value),
  isUsableDraftPhone: (value) => /^\+\d+$/.test(value),
  reactionPreviewText: (value) => value,
  composerHasFocusWithin: () => document.activeElement === els.messageText,
  limitedAssignmentBadgeHtml: () => "",
  limitedAssignmentsForConversation: () => [],
  messagePreviewText: (conversation) => conversation.last_text || "",
  conversationAvatarHtml: () => "",
  formatTime: () => "",
  updateDocumentTitle: noop,
  renderStatsPeriodOptions: noop,
  phoneDisplay: (phone) => phone,
  clearStatusPoll: noop,
  cacheCurrentThread: noop,
  finishDesktopThreadSwitch: noop,
  invalidateMessageLayoutCorrections: noop,
  clearNewMessagesAffordance: noop,
  pushMobileThreadState: noop,
  setMobileThreadOpen: noop,
  clearRecipientSuggestions: noop,
  renderThreadHeader: noop,
  renderMessages: noop,
  showComposerError: noop,
  focusConversationRow: noop,
  messagesWithParticipantMetadata: (messages) => messages,
});
vm.runInContext(
  [sources.state, sources.translations, ...sources.functions].join("\n\n") +
  "\nglobalThis.app = { state, t, renderSharedDraft, useSharedDraft, discardSharedDraft, " +
  "conversationDraftSnapshot, renderConversations, composerSnapshot, composerDraftKey, " +
  "clearComposerDraft, renderCategoryTabs, applyStaticTranslations, " +
  "openLocalDraft, localDraftConversationIds, " +
  "saveAndRenderComposerDraftForCurrentRecipients, restoreFailedSendDraft, " +
  "saveComposerDraftForCurrentRecipients, restoreComposerDraftForRecipients, applyThreadPayload };",
  context,
);
const app = context.app;

function conversation(id, text = `Shared text ${id}`, revision = `revision-${id}`) {
  return {
    id, title: `Thread ${id}`, participants: [{ role: "participant", phone_number: `+1555000000${id}` }],
    shared_draft: { conversation_id: id, text, revision },
  };
}

function openThread(thread) {
  app.saveComposerDraftForCurrentRecipients();
  app.applyThreadPayload({ conversation: thread, messages: [] }, thread.id);
  app.restoreComposerDraftForRecipients();
  app.renderSharedDraft();
}

function deferred() {
  let resolve, reject;
  const promise = new Promise((onResolve, onReject) => { resolve = onResolve; reject = onReject; });
  return { promise, resolve, reject };
}

async function run() {
  const first = conversation(1);
  const second = conversation(2);
  app.state.conversations = [first, second];
  openThread(first);

  switch (process.argv[2]) {
    case "safe_render": {
      const text = '<img src=x onerror="alert(1)"> & <script>bad()</script>\nSecond line';
      first.shared_draft.text = text;
      app.renderSharedDraft();
      assert.equal(els.sharedDraftText.textContent, text);
      assert.equal(els.sharedDraft.classList.contains("hidden"), false);
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
      assert.ok(!els.conversationList.innerHTML.includes("<script>"));
      for (const [language, title, action] of [
        ["en", "Shared draft", "Use draft"],
        ["es", "Borrador compartido", "Usar borrador"],
        ["fr", "Brouillon partagé", "Utiliser le brouillon"],
      ]) {
        app.state.language = language;
        app.renderSharedDraft();
        assert.equal(els.sharedDraftTitle.textContent, title);
        assert.equal(els.sharedDraftUse.textContent, action);
        assert.ok(els.sharedDraftNotice.textContent);
      }
      app.state.composerDraftsByRecipient.set(app.composerDraftKey(), { text: "My local reply" });
      assert.equal(app.conversationDraftSnapshot(first).text, "My local reply");
      break;
    }
    case "local_content": {
      for (const local of [
        { text: "An unsent reply", mediaUrls: "", uploadedMedia: [] },
        { text: "", mediaUrls: "https://example.test/file.png", uploadedMedia: [] },
        { text: "", mediaUrls: "", uploadedMedia: [{ url: "/uploads/photo.png" }] },
        { text: "", mediaUrls: "", uploadedMedia: [], pending: [{ id: 1, progress: 50 }] },
      ]) {
        els.messageText.value = local.text;
        els.mediaUrls.value = local.mediaUrls;
        app.state.uploadedMedia = local.uploadedMedia;
        app.state.mediaUploadProgress = local.pending || [];
        app.renderSharedDraft();
        assert.equal(els.sharedDraftUse.disabled, true);
        const before = JSON.stringify(app.composerSnapshot());
        app.useSharedDraft();
        assert.equal(JSON.stringify(app.composerSnapshot()), before);
        assert.equal(els.sharedDraftText.textContent, first.shared_draft.text);
      }
      els.messageText.value = "";
      els.mediaUrls.value = "";
      app.state.uploadedMedia = [];
      app.state.mediaUploadProgress = [];
      app.renderSharedDraft();
      assert.equal(els.sharedDraftUse.disabled, false);
      app.useSharedDraft();
      assert.equal(els.messageText.value, first.shared_draft.text);
      assert.equal(els.fromNumber.value, "+15550000001");
      assert.equal(app.state.composerDraftsByRecipient.get(app.composerDraftKey()).text, first.shared_draft.text);
      assert.equal(first.shared_draft.text, "Shared text 1");
      assert.equal(requests.length, 0);
      break;
    }
    case "switch_threads": {
      app.useSharedDraft();
      els.messageText.value += " with local changes";
      openThread(second);
      assert.equal(els.messageText.value, "");
      assert.equal(els.sharedDraftText.textContent, "Shared text 2");
      app.useSharedDraft();
      openThread(first);
      assert.equal(els.messageText.value, "Shared text 1 with local changes");
      assert.equal(els.sharedDraftText.textContent, "Shared text 1");
      app.state.pendingConversationId = 2;
      els.messageText.value = "";
      app.renderSharedDraft();
      app.useSharedDraft();
      assert.equal(els.messageText.value, "");
      assert.equal(els.sharedDraftUse.disabled, true);
      app.state.pendingConversationId = null;
      app.state.currentConversationId = 2;
      app.renderSharedDraft();
      assert.equal(els.sharedDraft.classList.contains("hidden"), true);
      assert.equal(els.sharedDraftText.textContent, "");
      app.state.currentConversation = null;
      app.state.currentConversationId = null;
      app.renderSharedDraft();
      assert.equal(els.sharedDraft.classList.contains("hidden"), true);
      break;
    }
    case "discard_switch": {
      app.state.threadCache.set(1, { conversation: first, messages: [] });
      const pending = deferred();
      apiHandler = () => pending.promise;
      const discard = app.discardSharedDraft();
      assert.equal(els.sharedDraftDiscard.disabled, true);
      assert.equal(els.sharedDraftUse.disabled, true);
      app.useSharedDraft();
      assert.equal(els.messageText.value, "");
      assert.equal(requests[0].path, "/api/conversations/1/draft/delete");
      assert.equal(requests[0].options.method, "POST");
      assert.deepEqual(JSON.parse(requests[0].options.body), { expected_revision: "revision-1" });
      await app.discardSharedDraft();
      assert.equal(requests.length, 1);
      openThread(second);
      els.messageText.value = "Another local message";
      pending.resolve({ draft: null });
      await discard;
      assert.equal(app.state.conversations[0].shared_draft, null);
      assert.equal(app.state.threadCache.get(1).conversation.shared_draft, null);
      assert.equal(app.state.currentConversation.shared_draft.revision, "revision-2");
      assert.equal(els.sharedDraftText.textContent, "Shared text 2");
      assert.equal(els.messageText.value, "Another local message");
      assert.equal(els.sharedDraftDiscard.disabled, false);
      break;
    }
    case "discard_replaced": {
      const pending = deferred();
      apiHandler = () => pending.promise;
      const discard = app.discardSharedDraft();
      const newer = conversation(1, "Newer shared reply", "new-revision");
      app.state.currentConversation = newer;
      app.state.conversations[0] = newer;
      app.state.threadCache.set(1, { conversation: newer, messages: [] });
      els.messageText.value = "My local reply";
      pending.resolve({ draft: null });
      await discard;
      assert.equal(app.state.currentConversation.shared_draft.revision, "new-revision");
      assert.equal(app.state.conversations[0].shared_draft.revision, "new-revision");
      assert.equal(app.state.threadCache.get(1).conversation.shared_draft.revision, "new-revision");
      assert.equal(els.sharedDraftText.textContent, "Newer shared reply");
      assert.equal(els.messageText.value, "My local reply");
      break;
    }
    case "discard_conflict": {
      apiHandler = async () => { throw new Error("The shared draft has changed."); };
      els.messageText.value = "My unsent text";
      await app.discardSharedDraft();
      assert.equal(app.state.currentConversation.shared_draft.revision, "revision-1");
      assert.equal(els.messageText.value, "My unsent text");
      assert.equal(els.sharedDraftDiscard.disabled, false);
      assert.equal(polls.length, 1);
      assert.equal(polls[0].force, true);
      assert.ok(notifications.includes("The shared draft has changed."));
      break;
    }
    case "drafts_filter": {
      const rows = [first, ...[2, 3, 4, 5, 6, 7].map((id) => ({ ...conversation(id), shared_draft: null }))];
      rows[1].last_text = "Already sent";
      rows[1].last_direction = "outbound";
      rows[6].last_text = "Queued message";
      rows[6].last_status = "scheduled";
      const snapshots = [
        [rows[2], { text: "Unsent text" }],
        [rows[3], { mediaUrls: "https://example.test/photo.png" }],
        [rows[4], { uploadedMedia: [{ url: "/uploads/photo.png" }] }],
        [rows[5], { text: " \n ", mediaUrls: "  ", uploadedMedia: [] }],
      ];
      for (const [row, snapshot] of snapshots) {
        const key = app.composerDraftKey(row.participants.map((participant) => participant.phone_number));
        app.state.composerDraftsByRecipient.set(key, { ...snapshot, conversationId: row.id });
      }
      app.state.conversations = rows;
      app.state.conversationCategory = "drafts";
      app.state.hasMoreConversations = false;
      first.last_text = "Previous message history";
      els.messageText.focus();
      app.renderConversations();
      for (const id of [1, 3, 4, 5]) assert.ok(els.conversationList.innerHTML.includes(`data-id="${id}"`));
      for (const id of [2, 6, 7]) assert.ok(!els.conversationList.innerHTML.includes(`data-id="${id}"`));
      assert.ok(els.conversationList.innerHTML.includes("Shared text 1"));
      assert.ok(els.conversationList.innerHTML.includes("Unsent text"));
      assert.ok(els.conversationList.innerHTML.includes(app.t("attachment.file")));
      assert.ok(!els.conversationList.innerHTML.includes(first.last_text), "Draft preview stays visible while composing");
      assert.ok(!els.conversationList.innerHTML.includes(app.t("conversation.first_imported")));
      assert.deepEqual(Array.from(app.localDraftConversationIds()), [3, 4, 5]);
      app.state.conversationCategory = "inbox";
      app.renderConversations();
      for (const row of rows) assert.ok(els.conversationList.innerHTML.includes(`data-id="${row.id}"`));
      break;
    }
    case "drafts_removed": {
      app.state.conversationCategory = "drafts";
      second.shared_draft = null;
      app.useSharedDraft();
      app.clearComposerDraft();
      assert.ok(els.conversationList.innerHTML.includes('data-id="1"'), "Shared copy remains after clearing local draft");
      await app.discardSharedDraft();
      assert.ok(!els.conversationList.innerHTML.includes('data-id="1"'));
      openThread(second);
      els.messageText.value = "New unsent reply";
      app.saveComposerDraftForCurrentRecipients();
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes('data-id="2"'));
      app.clearComposerDraft();
      assert.ok(!els.conversationList.innerHTML.includes('data-id="2"'));
      assert.equal(app.state.composerDraftsByRecipient.size, 0);
      break;
    }
    case "drafts_current_thread_reappears": {
      app.state.conversationCategory = "drafts";
      first.shared_draft = null;
      second.shared_draft = null;
      els.messageText.value = "Previous reply";
      app.saveAndRenderComposerDraftForCurrentRecipients();
      assert.ok(els.conversationList.innerHTML.includes('data-id="1"'));
      app.clearComposerDraft();
      // A server refresh after sending drops the thread from Drafts, but it
      // stays open so another reply can be composed there.
      app.state.conversations = [];
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes(app.t("conversation.no_drafts")));
      els.messageText.value = "Fresh unsent follow-up";
      app.saveAndRenderComposerDraftForCurrentRecipients();
      assert.equal(app.state.conversations.length, 0);
      assert.ok(els.conversationList.innerHTML.includes('data-id="1"'));
      assert.ok(els.conversationList.innerHTML.includes("Fresh unsent follow-up"));
      assert.ok(!els.conversationList.innerHTML.includes("data-draft-key"));
      els.conversationSearch.value = "UNSENT FOLLOW-UP";
      app.state.loadedConversationSearchQuery = els.conversationSearch.value;
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes('data-id="1"'));
      els.conversationSearch.value = "not in this draft";
      app.state.loadedConversationSearchQuery = els.conversationSearch.value;
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes(app.t("conversation.no_results")));
      els.conversationSearch.value = "";
      app.state.conversations = [first];
      app.renderConversations();
      assert.equal(els.conversationList.innerHTML.match(/data-id="1"/g).length, 1);
      app.clearComposerDraft();
      assert.ok(!els.conversationList.innerHTML.includes('data-id="1"'));
      break;
    }
    case "drafts_cached_failed_send": {
      app.state.conversationCategory = "drafts";
      first.shared_draft = null;
      second.shared_draft = null;
      els.messageText.value = "Recover this failed unsent reply";
      const snapshot = app.composerSnapshot();
      const sendContext = { conversationId: first.id, recipientKey: app.composerDraftKey() };
      app.clearComposerDraft();
      app.state.threadCache.set(first.id, { conversation: first, messages: [] });
      openThread(second);
      app.state.conversations = [];
      els.messageText.value = "Working in the second conversation";
      app.restoreFailedSendDraft(sendContext, snapshot);
      assert.equal(app.state.currentConversationId, second.id);
      assert.equal(els.messageText.value, "Working in the second conversation");
      assert.ok(els.conversationList.innerHTML.includes('data-id="1"'));
      assert.ok(els.conversationList.innerHTML.includes(snapshot.text));
      assert.equal(app.state.composerDraftsByRecipient.get(sendContext.recipientKey).conversationId, first.id);
      els.conversationSearch.value = "FAILED UNSENT";
      app.state.loadedConversationSearchQuery = els.conversationSearch.value;
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes('data-id="1"'));
      els.conversationSearch.value = "missing draft";
      app.state.loadedConversationSearchQuery = els.conversationSearch.value;
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes(app.t("conversation.no_results")));
      break;
    }
    case "drafts_empty": {
      app.state.conversationCategory = "drafts";
      app.state.conversations = [];
      app.state.hasMoreConversations = false;
      app.renderConversations();
      const emptyDrafts = els.conversationList.innerHTML;
      assert.ok(emptyDrafts.trim());
      assert.ok(emptyDrafts.includes(app.t("conversation.no_drafts")));
      assert.ok(!emptyDrafts.includes("conversation-item"));
      assert.ok(!emptyDrafts.includes(app.t("conversation.first_imported")));
      els.conversationSearch.value = "missing draft";
      app.state.loadedConversationSearchQuery = "missing draft";
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes(app.t("conversation.no_results")));
      assert.notEqual(els.conversationList.innerHTML, emptyDrafts);
      break;
    }
    case "new_recipient_draft": {
      const recipients = ["+15550000008", "+15550000009"];
      const key = app.composerDraftKey(recipients);
      const snapshot = {
        text: "Reply for a new group",
        mediaUrls: "https://example.test/attachment.jpg",
        uploadedMedia: [{ url: "/uploads/photo.png", original_filename: "photo.png" }],
        fromNumber: "+15550000001",
        recipientLabels: { "+15550000008": "Alice <Example>", "+15550000009": "Bob" },
      };
      app.state.composerDraftsByRecipient.set(key, snapshot);
      app.state.conversationCategory = "drafts";
      app.state.conversations = [];
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes(`data-draft-key="${key}"`));
      assert.ok(els.conversationList.innerHTML.includes("Alice &lt;Example&gt;, Bob"));
      assert.ok(els.conversationList.innerHTML.includes(snapshot.text));
      els.conversationSearch.value = "ALICE";
      app.renderConversations();
      assert.ok(els.conversationList.innerHTML.includes(`data-draft-key="${key}"`));
      els.conversationSearch.value = "nonexistent recipient";
      app.state.loadedConversationSearchQuery = els.conversationSearch.value;
      app.renderConversations();
      assert.ok(!els.conversationList.innerHTML.includes("data-draft-key"));
      els.conversationSearch.value = "";
      els.messageText.value = "Keep this existing conversation's reply";
      app.openLocalDraft(key);
      assert.equal(app.state.currentConversationId, null);
      assert.equal(app.state.currentConversation, null);
      assert.deepEqual(Array.from(app.state.recipientDraft), recipients);
      assert.equal(app.state.recipientDraftLabels[recipients[0]], "Alice <Example>");
      assert.equal(els.messageText.value, snapshot.text);
      assert.equal(els.mediaUrls.value, snapshot.mediaUrls);
      assert.equal(app.state.uploadedMedia[0].url, snapshot.uploadedMedia[0].url);
      assert.notEqual(app.state.uploadedMedia[0], snapshot.uploadedMedia[0]);
      assert.equal(document.activeElement, els.messageText);
      const savedPrevious = app.state.composerDraftsByRecipient.get(app.composerDraftKey(["+15550000001"]));
      assert.equal(savedPrevious.text, "Keep this existing conversation's reply");
      assert.equal(savedPrevious.conversationId, 1);
      assert.deepEqual(Array.from(app.localDraftConversationIds()), [1]);
      assert.equal(app.state.composerDraftsByRecipient.get(key).conversationId, null);
      assert.equal(app.state.composerDraftsByRecipient.get(key).recipientLabels[recipients[0]], "Alice <Example>");
      app.clearComposerDraft();
      assert.ok(!els.conversationList.innerHTML.includes(`data-draft-key="${key}"`));
      assert.equal(app.state.composerDraftsByRecipient.has(key), false);
      break;
    }
    case "drafts_icon": {
      const tab = els.categoryTabs.find((candidate) => candidate.dataset.category === "drafts");
      assert.ok(tab, "Drafts category button is present");
      const icon = tab.innerHTML;
      assert.match(icon, /<svg\b/);
      assert.equal(tab.textContent.trim(), "");
      app.state.conversationCategory = "drafts";
      for (const [language, label] of [["en", "Drafts"], ["es", "Borradores"], ["fr", "Brouillons"]]) {
        app.state.language = language;
        app.applyStaticTranslations();
        app.renderCategoryTabs();
        assert.equal(tab.innerHTML, icon, "Rendering and language changes preserve the icon");
        assert.equal(tab.getAttribute("aria-label"), label);
        assert.equal(tab.getAttribute("title"), label);
        assert.equal(tab.getAttribute("aria-selected"), "true");
      }
      app.state.conversationCategory = "inbox";
      app.renderCategoryTabs();
      assert.equal(tab.getAttribute("aria-selected"), "false");
      assert.equal(tab.innerHTML, icon);
      break;
    }
    default:
      throw new Error(`Unknown scenario: ${process.argv[2]}`);
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
