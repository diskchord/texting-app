"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const sources = JSON.parse(fs.readFileSync(0, "utf8"));
const noop = () => {};
const els = {
  messages: { innerHTML: "", scrollTop: 0, querySelectorAll() { return []; } },
};
const context = vm.createContext({
  els,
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
  messageById: (id) => ({ id }),
});
vm.runInContext(
  [sources.state, sources.translations, sources.reactions, ...sources.functions].join("\n\n") +
    "\nglobalThis.app = { state, renderMessages, renderMessageEditHistory, messagesWithInlineReactions, " +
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

const scenarios = {
  render_history() {
    app.renderMessages([original], "preserve");
    assert.ok(!els.messages.innerHTML.includes("<details"));
    app.renderMessages([edited], "preserve");
    const html = els.messages.innerHTML;
    assert.equal((html.match(/<article /g) || []).length, 1);
    assert.ok(html.includes(`<div class="message-text">${edited.text}</div>`));
    assert.ok(html.includes(`<div class="message-edit-version-text">${original.text}</div>`));
    assert.ok(html.includes('aria-label="Previous versions"'));
    assert.ok(html.includes('>Edited</summary>'));
    assert.ok(html.includes(`datetime="${originalTime}"`));
    assert.ok(html.includes(`title="Edited Time: ${revisionTime}"`));
    assert.ok(!html.includes('<details class="message-edit-history" open>'));
    const hostile = {
      ...edited, edit_history: [
        { text: '<script>alert("old")</script>\nsecond line', occurred_at: '" onfocus="bad' },
        { text: "Another & older version", occurred_at: originalTime },
      ],
    };
    const history = app.renderMessageEditHistory(hostile);
    assert.ok(!history.includes("<script>"));
    assert.ok(history.includes("&lt;script&gt;"));
    assert.ok(history.includes('datetime="&quot; onfocus=&quot;bad"'));
    assert.ok(history.indexOf("&lt;script&gt;") < history.indexOf("Another &amp; older version"));
    for (const [language, label] of [["en", "Edited"], ["es", "Editado"], ["fr", "Modifié"]]) {
      app.state.language = language;
      assert.ok(app.renderMessageEditHistory(edited).includes(`>${label}</summary>`));
    }
  },

  preserve_disclosure() {
    app.state.messageDomConversationId = 7;
    els.messages.querySelectorAll = (selector) => selector === ".message-edit-history[open]"
      ? [{ closest: () => ({ dataset: { messageId: "1" } }) }] : [];
    app.renderMessages([edited], "preserve");
    assert.ok(els.messages.innerHTML.includes('<details class="message-edit-history" open>'));
    app.state.currentConversationId = 8;
    app.renderMessages([edited], "preserve");
    assert.ok(!els.messages.innerHTML.includes('<details class="message-edit-history" open>'));
    const historyTarget = {
      closest(selector) { return selector.split(", ").includes(".message-edit-history") ? this : null; },
    };
    assert.equal(app.reactionTargetFromEvent({ target: historyTarget }), null,
      "Opening/selecting history must not activate the bubble's reaction menu");
    const row = { dataset: { messageId: "1" } };
    const ordinaryTarget = { closest: (selector) => selector === ".message-row[data-message-id]" ? row : null };
    assert.equal(app.reactionTargetFromEvent({ target: ordinaryTarget }).message.id, "1");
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
