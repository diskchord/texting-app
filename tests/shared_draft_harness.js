"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const sources = JSON.parse(fs.readFileSync(0, "utf8"));
const noop = () => {};
const document = { activeElement: null };

function element() {
  const classes = new Set();
  return {
    value: "", textContent: "", innerHTML: "", disabled: false, scrollTop: 0,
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
  showComposerError: noop,
  focusConversationRow: noop,
  messagesWithParticipantMetadata: (messages) => messages,
});
vm.runInContext(
  [sources.state, sources.translations, ...sources.functions].join("\n\n") +
  "\nglobalThis.app = { state, t, renderSharedDraft, useSharedDraft, discardSharedDraft, " +
  "conversationDraftSnapshot, renderConversations, composerSnapshot, composerDraftKey, " +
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
    default:
      throw new Error(`Unknown scenario: ${process.argv[2]}`);
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
