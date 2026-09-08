"use strict";

// Execute the application's search/list/poll functions with controlled network
// promises and debounce timers. DOM rendering and sound are observations only.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const sources = JSON.parse(fs.readFileSync(0, "utf8"));
const tokens = { bootstrap: "bootstrap-1", list: "list-1", conversation: "thread-1" };

async function flushPromises() {
  for (let index = 0; index < 8; index += 1) await Promise.resolve();
}

function harness() {
  const requests = [];
  const timers = new Map();
  const errors = [];
  const renders = [];
  let timerSequence = 0;
  let app;
  const els = {
    conversationSearch: { value: "", focusCount: 0, focus() { this.focusCount += 1; } },
    conversationSearchClear: { hidden: true },
    conversationList: { scrollTop: 37 },
  };
  const context = vm.createContext({
    els,
    setTimeout(callback, milliseconds) {
      const id = ++timerSequence;
      timers.set(id, { callback, milliseconds });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    api(url) {
      const request = { url, query: new URL(url, "https://switchboard.example").searchParams };
      request.promise = new Promise((resolve, reject) => {
        request.resolve = resolve;
        request.reject = reject;
      });
      requests.push(request);
      return request.promise;
    },
    renderConversations() { renders.push(Array.from(app.state.conversations, (row) => row.id)); },
    toast(message) { errors.push(message); },
    syncNativePullRefreshEnabled() {},
    trackInboundSoundKey() {},
    latestInboundSoundKeyFromConversations() { return ""; },
    applyRuntimeSettings() {},
    renderBootstrap() {},
    refreshCurrentConversationStatus() {
      throw new Error("Unchanged thread must not be reloaded by these search scenarios");
    },
  });
  vm.runInContext(
    `${sources.state}\n${sources.functions.join("\n\n")}\n` +
      "globalThis.app = { state, conversationListMatchesCurrentFilters, scheduleConversationSearchLoad, clearConversationSearch, loadConversations, performChangePoll };",
    context,
    { filename: "extracted-switchboard-search.js" },
  );
  app = context.app;
  const row = (id) => ({ id, last_message_at: `2026-09-08T12:00:${String(id).padStart(2, "0")}-04:00` });
  const ids = () => Array.from(app.state.conversations, (item) => item.id);
  function seed(query, conversationIds = [41], { hasMore = false, category = "inbox" } = {}) {
    Object.assign(app.state, {
      bootstrap: {},
      conversations: conversationIds.map(row),
      conversationCategory: category,
      loadedConversationCategory: category,
      loadedConversationSearchQuery: query,
      hasMoreConversations: hasMore,
      refreshTokens: { ...tokens },
      refreshConversationId: null,
    });
    els.conversationSearch.value = query;
  }
  async function runDebounce() {
    assert.equal(timers.size, 1, "Only the latest search debounce should remain");
    const [id, timer] = timers.entries().next().value;
    assert.equal(timer.milliseconds, 180);
    timers.delete(id);
    timer.callback();
    await flushPromises();
  }
  async function resolveList(request, conversationIds, hasMore = false) {
    request.resolve({ conversations: conversationIds.map(row), has_more: hasMore });
    await flushPromises();
  }
  async function resolveRefresh(request, nextTokens = tokens) {
    assert.equal(new URL(request.url, "https://switchboard.example").pathname, "/api/refresh");
    request.resolve({ tokens: { ...nextTokens } });
    await flushPromises();
  }
  return { ...app, els, requests, timers, errors, renders, seed, ids, runDebounce, resolveList, resolveRefresh };
}

const scenarios = {
  async failed_clear_poll_recovery() {
    const h = harness();
    h.seed("piano");
    h.state.currentConversationId = 71;
    h.state.currentConversation = { id: 71 };
    h.state.messages = [{ id: "open-message" }];
    h.state.refreshConversationId = 71;

    assert.equal(h.clearConversationSearch({ focus: true }), true);
    assert.equal(h.els.conversationSearch.value, "");
    assert.equal(h.els.conversationSearch.focusCount, 1);
    assert.deepEqual(h.ids(), [], "Old filtered results must leave the list immediately");
    assert.equal(h.state.hasMoreConversations, true, "Search exhaustion must not disable inbox pagination");
    assert.equal(h.requests.length, 1, "An empty query must bypass debounce");
    assert.equal(h.timers.size, 0);
    assert.equal(h.requests[0].query.get("search"), "");
    assert.equal(h.requests[0].query.has("before_id"), false);
    h.requests[0].reject(new Error("Network unavailable"));
    await flushPromises();
    assert.deepEqual(h.errors, ["Network unavailable"]);
    assert.equal(h.state.isLoadingConversations, false);
    assert.equal(h.conversationListMatchesCurrentFilters(), false);

    const poll = h.performChangePoll();
    await h.resolveRefresh(h.requests[1]);
    assert.equal(h.requests.length, 3, "Unchanged poll tokens must still retry the failed filter reload");
    assert.equal(h.requests[2].query.get("search"), "");
    await h.resolveList(h.requests[2], [1, 2, 3], true);
    await poll;
    assert.deepEqual(h.ids(), [1, 2, 3]);
    assert.equal(h.conversationListMatchesCurrentFilters(), true);
    assert.equal(h.state.hasMoreConversations, true);
    assert.equal(h.state.currentConversationId, 71);
    assert.equal(h.state.messages[0].id, "open-message");
  },

  async clear_overlapping_search() {
    const h = harness();
    h.seed("", [1], { hasMore: true });
    h.els.conversationSearch.value = "piano";
    h.scheduleConversationSearchLoad();
    await h.runDebounce();
    const olderSearch = h.requests[0];
    assert.equal(olderSearch.query.get("search"), "piano");
    h.clearConversationSearch();
    assert.equal(h.requests.length, 2);
    await h.resolveList(h.requests[1], [1, 2], true);
    await h.resolveList(olderSearch, [41]);
    assert.deepEqual(h.ids(), [1, 2]);
    assert.equal(h.state.loadedConversationSearchQuery, "");
    assert.equal(h.state.hasMoreConversations, true);
    assert.equal(h.state.pendingConversationSearch, false);
    assert.equal(h.conversationListMatchesCurrentFilters(), true);
  },

  async native_clear_during_append() {
    const h = harness();
    h.seed("piano", [7], { hasMore: true });
    const append = h.loadConversations({ append: true });
    assert.equal(h.requests[0].query.get("before_id"), "7");
    h.els.conversationSearch.value = "";
    h.scheduleConversationSearchLoad();
    assert.equal(h.requests.length, 2, "Native search-field clearing must immediately fetch the inbox");
    assert.equal(h.timers.size, 0);
    assert.deepEqual(h.ids(), []);
    await h.resolveList(h.requests[0], [8]);
    assert.equal(await append, false);
    assert.deepEqual(h.ids(), [], "A late filtered page cannot repopulate the cleared list");
    assert.equal(h.state.isLoadingConversations, true, "The stale page cannot finish the replacement request");
    await h.resolveList(h.requests[1], [1, 2], true);
    assert.deepEqual(h.ids(), [1, 2]);
    assert.equal(h.conversationListMatchesCurrentFilters(), true);
  },

  async same_query_retyped() {
    const h = harness();
    h.seed("", [1]);
    h.els.conversationSearch.value = "a";
    h.scheduleConversationSearchLoad();
    await h.runDebounce();
    h.els.conversationSearch.value = "ab";
    h.scheduleConversationSearchLoad();
    h.els.conversationSearch.value = "a";
    h.scheduleConversationSearchLoad();
    await h.resolveList(h.requests[0], [41]);
    assert.deepEqual(h.ids(), [], "Matching query text cannot revive a request from before intervening edits");
    assert.equal(h.state.pendingConversationSearch, true);
    assert.equal(h.conversationListMatchesCurrentFilters(), false);
    await h.runDebounce();
    assert.equal(h.requests.length, 2);
    await h.resolveList(h.requests[1], [42]);
    assert.deepEqual(h.ids(), [42]);
    assert.equal(h.conversationListMatchesCurrentFilters(), true);
  },

  async current_append() {
    const h = harness();
    h.seed("piano", [7], { hasMore: true });
    h.els.conversationList.scrollTop = 87;
    const append = h.loadConversations({ append: true });
    assert.equal(h.requests[0].query.get("search"), "piano");
    assert.equal(h.requests[0].query.get("before_id"), "7");
    await h.resolveList(h.requests[0], [7, 8]);
    assert.equal(await append, true);
    assert.deepEqual(h.ids(), [7, 8]);
    assert.equal(h.state.hasMoreConversations, false);
    assert.equal(h.state.isLoadingConversations, false);
    assert.equal(h.conversationListMatchesCurrentFilters(), true);
    assert.equal(h.els.conversationList.scrollTop, 87);
  },

  async poll_preserves_search_work() {
    const h = harness();
    h.seed("", [1]);
    h.els.conversationSearch.value = "piano";
    h.scheduleConversationSearchLoad();
    const nextTokens = { ...tokens, list: "list-2" };
    const firstPoll = h.performChangePoll();
    await h.resolveRefresh(h.requests[0], nextTokens);
    await firstPoll;
    assert.equal(h.requests.length, 1, "Polling must not bypass a pending search debounce");
    assert.equal(h.state.refreshTokens.list, tokens.list, "Skipped list work cannot consume the changed token");
    await h.runDebounce();
    const requestSequence = h.state.conversationRequestSeq;
    const secondPoll = h.performChangePoll();
    await h.resolveRefresh(h.requests[2], nextTokens);
    await secondPoll;
    assert.equal(h.requests.length, 3, "Polling must not supersede a search request already in flight");
    assert.equal(h.state.conversationRequestSeq, requestSequence);
    assert.equal(h.state.refreshTokens.list, tokens.list);
    await h.resolveList(h.requests[1], [7]);
    assert.deepEqual(h.ids(), [7]);
    assert.equal(h.conversationListMatchesCurrentFilters(), true);
  },

  async already_blank_stale_results() {
    const h = harness();
    h.seed("piano");
    h.els.conversationSearch.value = "";
    assert.equal(h.clearConversationSearch(), true);
    assert.deepEqual(h.ids(), []);
    assert.equal(h.requests.length, 1);
    await h.resolveList(h.requests[0], [1, 2]);
    assert.equal(h.clearConversationSearch(), false);
    assert.equal(h.requests.length, 1, "An already reconciled blank field needs no extra request");
  },

  async append_requires_current_context() {
    const h = harness();
    h.seed("piano", [7], { hasMore: true });
    h.els.conversationSearch.value = "";
    assert.equal(await h.loadConversations({ append: true }), false);
    assert.equal(h.requests.length, 0, "The old search cursor cannot paginate the unfiltered inbox");
  },

  async append_response_filter_guards() {
    for (const changedFilter of ["query", "category"]) {
      const h = harness();
      h.seed("piano", [7], { hasMore: true });
      const append = h.loadConversations({ append: true });
      // Check response guards independently of the input handler's generation
      // invalidation, as a DOM/category change may precede that handler.
      if (changedFilter === "query") h.els.conversationSearch.value = "";
      else h.state.conversationCategory = "hidden";
      await h.resolveList(h.requests[0], [8]);
      assert.equal(await append, false, `A response for an old ${changedFilter} must be rejected`);
      assert.deepEqual(h.ids(), [7]);
      assert.equal(h.state.hasMoreConversations, true);
      assert.equal(h.conversationListMatchesCurrentFilters(), false);
    }
  },
};

async function main() {
  const scenario = process.argv[2];
  assert.equal(typeof scenarios[scenario], "function", `Unknown scenario: ${scenario}`);
  await scenarios[scenario]();
  process.stdout.write(`Passed: ${scenario}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
});
