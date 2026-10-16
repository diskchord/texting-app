"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const sources = JSON.parse(fs.readFileSync(0, "utf8"));
const noop = () => {};
const document = { activeElement: null };
function element({ hidden = false, dataset = {} } = {}) {
  const classes = new Set(hidden ? ["hidden"] : []);
  return {
    innerHTML: "", dataset,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
    },
    focus() { document.activeElement = this; },
    blur() { if (document.activeElement === this) document.activeElement = null; },
    contains(target) { return target === this || (this.children || []).includes(target); },
  };
}
const trigger = element({ dataset: { messageEditHistoryId: "1" } });
const els = {
  messages: {
    ...element(), scrollTop: 0,
    querySelectorAll(selector) {
      if (selector === "[data-message-edit-history-id]") return [trigger];
      return [];
    },
  },
  messageEditHistoryModal: element({ hidden: true }),
  messageEditHistoryBody: element(),
  messageEditHistoryClose: element(),
  messageEditHistoryDone: element(),
};
els.messageEditHistoryModal.children = [els.messageEditHistoryClose, els.messageEditHistoryBody, els.messageEditHistoryDone];
const context = vm.createContext({
  els,
  document,
  requestAnimationFrame: (callback) => callback(),
  isModalOpen: (modal) => Boolean(modal && !modal.classList.contains("hidden")),
  blurActiveElementWithin: (container) => {
    if (container === document || container.contains(document.activeElement)) document.activeElement?.blur();
  },
  syncNativePullRefreshEnabled: noop,
  closeReactionMenu: noop,
  invalidateMessageLayoutCorrections: noop,
  finishThreadLoadingState: noop,
  captureMessageMediaPlayback: () => new Map(),
  restoreMessageMediaPlayback: noop,
  beginMessageBottomStick: noop,
  cancelMessageBottomStick: noop,
  clearNewMessagesAffordance: noop,
  captureMessageScrollAnchor: () => null,
  restoreMessageScrollAnchor: noop,
  updateComposerOffset: noop,
  watchMessageMediaForScrollMode: noop,
  scrollMessagesToBottom: noop,
  renderReadStateButton: noop,
  renderAttachment: () => "",
  renderMessageReactions: () => "",
  isVoicemailMessage: () => false,
  isFaxMessage: () => false,
  isAudioAttachment: () => false,
  participantByPhone: () => null,
  participantSavedName: () => "",
  phoneDisplay: (value) => value,
  limitedAssignmentBadgeHtml: () => "",
  limitedAssignmentsForRecord: () => [],
  formatTime: (value) => `Time: ${value}`,
  formatDay: (value) => value.slice(0, 10),
});
vm.runInContext(
  [sources.state, sources.translations, sources.reactions, sources.diff, ...sources.functions].join("\n\n") +
    "\nglobalThis.app = { state, renderMessages, renderMessageEditHistory, messagesWithInlineReactions, " +
    "renderMessageEditVersions, renderMessageEditHistoryModal, openMessageEditHistory, " +
    "closeMessageEditHistory, handleMessageEditHistoryKeydown, " +
    "reactionTargetFromEvent, mergeRefreshedThreadPayload, newMessageItemCount, " +
    "commitRenderedInboundWatermark, refreshedMessagesQuery, messageChronologyKey };",
  context,
);
const app = context.app;
app.state.currentConversationId = 7;
const originalTime = "2026-09-17T16:24:00-04:00";
const revisionTime = "2026-09-17T16:28:00-04:00";
const original = {
  id: 1, direction: "inbound", from_number: "+12075550101", from_display: "Rachel & Peter Bennett",
  text: "We have received the invoice on the email.", occurred_at: originalTime,
  status: "received", attachments: [],
};
const edited = {
  ...original, text: "We have received the invoice in the email.", edited_at: revisionTime,
  last_activity_at: revisionTime, read_through_message_id: 3,
  edit_history: [{ text: original.text, occurred_at: originalTime }],
};
const following = { ...original, id: 2, text: "Thanks!", occurred_at: "2026-09-17T16:26:00-04:00" };
function renderThread(messages) {
  app.state.messages = messages;
  app.renderMessages(messages, "preserve");
}
function dialogIsOpen() {
  return !els.messageEditHistoryModal.classList.contains("hidden");
}
function versionItems(message) {
  return [...app.renderMessageEditVersions(message).matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)]
    .map((match) => match[1]);
}
function expectChange(html, removed, added) {
  assert.match(html, new RegExp(`<del\\b[^>]*>${removed}</del>`));
  assert.match(html, new RegExp(`<ins\\b[^>]*>${added}</ins>`));
}
function keydown(key, shiftKey = false) {
  let prevented = false;
  app.handleMessageEditHistoryKeydown({ key, shiftKey, preventDefault() { prevented = true; }, stopPropagation: noop });
  return prevented;
}

const scenarios = {
  render_history() {
    renderThread([original]);
    assert.ok(!els.messages.innerHTML.includes("<details"));
    assert.ok(!els.messages.innerHTML.includes("data-message-edit-history-id"));
    renderThread([edited]);
    const html = els.messages.innerHTML;
    assert.equal((html.match(/<article /g) || []).length, 1);
    assert.ok(html.includes(`<div class="message-text">${edited.text}</div>`));
    assert.ok(!html.includes(original.text), "The old text must appear only in the dialog");
    assert.ok(!html.includes("<details"));
    assert.ok(!html.includes("<ins") && !html.includes("<del"), "The bubble shows the clean current text");
    assert.ok(html.includes('data-message-edit-history-id="1"'));
    assert.ok(html.includes('aria-haspopup="dialog"'));
    assert.ok(html.includes('>Edited</button>'));
    assert.ok(html.includes(`title="Edited Time: ${revisionTime}"`));
    for (const [language, label] of [["en", "Edited"], ["es", "Editado"], ["fr", "Modifié"]]) {
      app.state.language = language;
      assert.ok(app.renderMessageEditHistory(edited).includes(`>${label}</button>`));
    }
  },

  version_diffs() {
    const versions = versionItems(edited);
    assert.equal(versions.length, 2, "Both the current version and original belong in the dialog");
    assert.ok(versions[0].includes(`datetime="${revisionTime}"`));
    assert.ok(versions[0].includes("Current"));
    expectChange(versions[0], "on", "in");
    assert.ok(versions[1].includes(`datetime="${originalTime}"`));
    assert.ok(versions[1].includes(original.text));
    assert.ok(!versions[1].includes("<ins") && !versions[1].includes("<del"));

    const revertedTime = "2026-09-17T16:31:00-04:00";
    const reverted = {
      ...edited, text: original.text, edited_at: revertedTime,
      edit_history: [...edited.edit_history, { text: edited.text, occurred_at: revisionTime }],
    };
    const revertedVersions = versionItems(reverted);
    assert.equal(revertedVersions.length, 3);
    assert.ok(revertedVersions[0].includes(`datetime="${revertedTime}"`));
    assert.ok(revertedVersions[1].includes(`datetime="${revisionTime}"`));
    assert.ok(revertedVersions[2].includes(`datetime="${originalTime}"`));
    expectChange(revertedVersions[0], "in", "on");
    expectChange(revertedVersions[1], "on", "in");
    assert.ok(revertedVersions[2].includes(original.text));
    assert.ok(!revertedVersions[2].includes("<ins") && !revertedVersions[2].includes("<del"));
  },

  safe_history() {
    const hostile = {
      ...edited, text: '<img src=x onerror="bad"> & current', edited_at: '" onclick="bad', edit_history: [
        { text: '<script>alert("old")</script>\nsecond line & first', occurred_at: '" onfocus="bad' },
      ],
    };
    const history = app.renderMessageEditVersions(hostile);
    assert.ok(!history.includes("<script>") && !history.includes("<img"));
    assert.ok(history.includes("&lt;script&gt;"));
    assert.ok(history.includes("&amp;"));
    assert.ok(history.includes("\nsecond line"), "Previous-version line breaks are preserved");
    assert.ok(history.includes('datetime="&quot; onfocus=&quot;bad"'));
    assert.ok(history.includes('datetime="&quot; onclick=&quot;bad"'));
    assert.ok(!history.includes('datetime="" onfocus="bad"'));
    assert.ok(!history.includes('datetime="" onclick="bad"'));
  },

  preserve_dialog() {
    renderThread([edited, following]);
    app.openMessageEditHistory("1");
    assert.ok(dialogIsOpen());
    assert.equal(String(app.state.editHistoryMessageId), "1");
    assert.equal(Number(app.state.editHistoryConversationId), 7);
    expectChange(els.messageEditHistoryBody.innerHTML, "on", "in");
    const newRevision = {
      ...edited, text: "Final invoice wording", edited_at: "2026-09-17T16:31:00-04:00",
      edit_history: [...edited.edit_history, { text: edited.text, occurred_at: revisionTime }],
    };
    renderThread([newRevision, following]);
    assert.ok(dialogIsOpen(), "Same-thread refresh keeps the dialog open");
    const currentText = els.messageEditHistoryBody.innerHTML.match(/<div class="message-edit-version-text">([\s\S]*?)<\/div>/)[1]
      .replace(/<del\b[^>]*>[\s\S]*?<\/del>/g, "").replace(/<\/?ins\b[^>]*>/g, "");
    assert.equal(currentText, newRevision.text, "The open dialog refreshes to the newly edited text");
    assert.equal((els.messageEditHistoryBody.innerHTML.match(/<li\b/g) || []).length, 3);
    app.state.currentConversationId = 8;
    renderThread([newRevision]);
    assert.ok(!dialogIsOpen(), "A thread switch closes history even when message IDs overlap");
    assert.ok(!app.state.editHistoryMessageId);
    app.state.currentConversationId = 7;
    renderThread([edited, following]);
    app.openMessageEditHistory(1);
    renderThread([following]);
    assert.ok(!dialogIsOpen(), "Removing the selected message closes history");
    renderThread([edited]);
    app.openMessageEditHistory(1);
    renderThread([]);
    assert.ok(!dialogIsOpen(), "An empty refreshed thread closes history");
    app.openMessageEditHistory(999);
    assert.ok(!dialogIsOpen(), "Missing messages cannot open an empty dialog");
    renderThread([original]);
    app.openMessageEditHistory(1);
    assert.ok(!dialogIsOpen(), "An unedited message cannot open an empty dialog");
  },

  dialog_keyboard() {
    renderThread([edited]);
    trigger.focus();
    app.openMessageEditHistory(1);
    assert.ok(dialogIsOpen());
    assert.ok(els.messageEditHistoryModal.contains(document.activeElement), "Opening moves focus into the dialog");
    els.messageEditHistoryDone.focus();
    assert.ok(keydown("Tab"));
    assert.equal(document.activeElement, els.messageEditHistoryClose, "Tab wraps from the last to first control");
    assert.ok(keydown("Tab", true));
    assert.equal(document.activeElement, els.messageEditHistoryDone, "Shift-Tab wraps from the first to last control");
    els.messageEditHistoryModal.focus();
    assert.ok(keydown("Tab"));
    assert.equal(document.activeElement, els.messageEditHistoryClose, "Tab from the dialog container enters its controls");
    assert.ok(!keydown("ArrowRight"), "Unrelated keyboard actions keep their normal behavior");
    els.messageEditHistoryBody.focus();
    assert.ok(!keydown("Tab"), "Tab from the scrollable history keeps the normal path to Done");
    assert.ok(keydown("Escape"));
    assert.ok(!dialogIsOpen());
    assert.equal(document.activeElement, trigger, "Escape restores focus to the Edited button");
    assert.ok(!app.state.editHistoryMessageId);
    assert.ok(!app.state.editHistoryConversationId);
    app.openMessageEditHistory(1);
    app.closeMessageEditHistory({ restoreFocus: true });
    assert.equal(document.activeElement, trigger, "Close and Done can share the focus-restoring close function");
    assert.ok(!dialogIsOpen());
  },

  history_reactions() {
    renderThread([edited]);
    const historyTarget = {
      closest(selector) { return selector.split(", ").includes("button") ? this : null; },
    };
    assert.equal(app.reactionTargetFromEvent({ target: historyTarget }), null,
      "Opening/selecting history must not activate the bubble's reaction menu");
    const row = { dataset: { messageId: "1" } };
    const ordinaryTarget = { closest: (selector) => selector === ".message-row[data-message-id]" ? row : null };
    assert.equal(app.reactionTargetFromEvent({ target: ordinaryTarget }).message.id, 1);
  },

  reactions() {
    const secondRevision = {
      ...edited, text: "Final invoice wording", edit_history: [...edited.edit_history,
        { text: edited.text, occurred_at: revisionTime }],
    };
    const reactions = [original.text, edited.text, secondRevision.text].map((text, index) => ({
      ...following, id: index + 10, from_number: "+12075550102", text: `Liked “${text}”`,
    }));
    const visible = app.messagesWithInlineReactions([secondRevision, ...reactions]);
    assert.equal(visible.length, 1);
    assert.equal(visible[0].inline_reactions.length, 3);
    assert.equal(visible[0].text, secondRevision.text);
    assert.equal(secondRevision.inline_reactions, undefined, "Projection must not mutate cached message objects");
    assert.equal(app.messagesWithInlineReactions([secondRevision,
      { ...reactions[0], from_number: original.from_number }]).length, 2);
  },

  cached_revisions() {
    const oldNotice = { ...original, id: 3, text: `Edited to “${edited.text}”`, occurred_at: revisionTime };
    const fresh = {
      messages: [following], updated_messages: [edited], replaced_message_ids: [3],
      older_count: 1, has_more: true,
    };
    const result = app.mergeRefreshedThreadPayload([original, following, oldNotice], fresh);
    assert.deepEqual(Array.from(result.messages, (message) => message.id), [1, 2]);
    assert.equal(result.messages[0].text, edited.text);
    assert.equal(result.messages[0].edit_history[0].text, original.text);
    assert.equal(result.older_count, 0);
    assert.equal(result.has_more, false);
    assert.equal(app.newMessageItemCount([original, following], result.messages), 0);
    const intervening = { ...original, id: 4, text: "Between original and cached range",
      occurred_at: "2026-09-17T16:25:00-04:00" };
    const filledGap = { ...fresh, updated_messages: [edited, intervening], older_count: 2 };
    const withoutOriginal = app.mergeRefreshedThreadPayload([following, oldNotice], filledGap);
    assert.deepEqual(Array.from(withoutOriginal.messages, (message) => message.id), [1, 4, 2],
      "The server's intervening messages must fill the gap before moving the next-page cursor");
    assert.equal(withoutOriginal.older_count, 0);
    assert.equal(withoutOriginal.has_more, false);
    assert.equal(app.newMessageItemCount([following, oldNotice], withoutOriginal.messages, withoutOriginal.updated_messages), 0,
      "Older originals and intervening history are not new arrivals");
    const newArrival = { ...following, id: 5, text: "New arrival", occurred_at: "2026-09-17T16:30:00-04:00" };
    const withNewArrival = app.mergeRefreshedThreadPayload([following, oldNotice], {
      ...filledGap, messages: [following, newArrival],
    });
    assert.equal(app.newMessageItemCount([following, oldNotice], withNewArrival.messages, withNewArrival.updated_messages), 1,
      "A genuinely new main-page message still counts alongside historical backfill");
    const hiddenOldest = app.mergeRefreshedThreadPayload([oldNotice], filledGap);
    assert.deepEqual(Array.from(hiddenOldest.messages, (message) => message.id), [1, 4, 2]);
    assert.equal(hiddenOldest.older_count, 0);
    const newestPage = app.mergeRefreshedThreadPayload([original], { messages: [edited], older_count: 0 });
    assert.equal(newestPage.messages[0].text, edited.text);
  },

  read_watermark() {
    app.commitRenderedInboundWatermark([original, following]);
    assert.equal(app.state.renderedInboundMessageId, 2);
    app.commitRenderedInboundWatermark([edited, following]);
    assert.equal(app.state.renderedInboundMessageId, 3, "Guard must acknowledge the displayed revision event");
    assert.equal(app.state.renderedInboundConversationId, 7);
    assert.equal(app.state.renderedInboundWatermarkReady, true);
    assert.ok(app.messageChronologyKey(edited) < app.messageChronologyKey(following));
    app.commitRenderedInboundWatermark([{ ...edited, direction: "outbound" }, following]);
    assert.equal(app.state.renderedInboundMessageId, 2, "Outbound edits cannot advance an inbound read guard");
  },

  refresh_cursor() {
    assert.equal(app.refreshedMessagesQuery([]), "");
    const expected = `&loaded_after=${encodeURIComponent(originalTime)}&loaded_after_id=1`;
    assert.equal(app.refreshedMessagesQuery([
      { ...original, id: "optimistic-1" }, { ...original, id: "scheduled-2" },
      { ...original, id: -1 }, { id: 3 }, following, original,
    ]), expected);
    assert.equal(app.refreshedMessagesQuery(Array.from({ length: 5010 }, (_, index) => ({
      ...original, id: index + 1,
    }))), expected, "The full loaded range must be refreshed without an unbounded list of IDs");
  },
};

const scenario = scenarios[process.argv[2]];
assert.ok(scenario, "Unknown edit history scenario");
scenario();
