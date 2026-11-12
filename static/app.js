import { messageTextDiff } from "./message-diff.js?v=message-edit-dialog-1";

const state = {
  bootstrap: null,
  conversations: [],
  conversationCategory: "inbox",
  hasMoreConversations: true,
  isLoadingConversations: false,
  pendingConversationSearch: false,
  loadingConversationSearchQuery: "",
  loadedConversationSearchQuery: "",
  loadedConversationCategory: null,
  conversationRequestSeq: 0,
  openConversationSeq: 0,
  pendingConversationId: null,
  pendingConversationTargetMessageId: "",
  pendingConversationShouldReceiveFocus: false,
  currentConversationId: null,
  currentConversation: null,
  messages: [],
  editHistoryMessageId: null,
  editHistoryConversationId: null,
  retryingMessageIds: new Set(),
  hasMoreMessages: false,
  olderCount: 0,
  statusPollTimer: null,
  statusPollInFlight: 0,
  threadRefreshSeq: 0,
  autoRefreshTimer: null,
  autoRefreshForceInFlight: false,
  autoRefreshPromise: null,
  autoRefreshSeconds: 5,
  refreshTokens: null,
  refreshConversationId: null,
  foregroundRefreshInFlight: false,
  openConversationController: null,
  threadLoadedConversationId: null,
  threadCache: new Map(),
  threadRevalidationFailedIds: new Set(),
  readOnOpenPendingIds: new Set(),
  readOnOpenPromises: new Map(),
  conversationReadMutationIds: new Set(),
  conversationReadMutationTargets: new Map(),
  conversationReadMutationResults: new Map(),
  searchTimer: null,
  searchTargetMessageId: "",
  searchTargetTerms: [],
  phoneContactsSyncing: false,
  lightboxImages: [],
  lightboxIndex: 0,
  recipientDraft: [],
  recipientDraftLabels: {},
  composerDraftsByRecipient: new Map(),
  sharedDraftDiscardingIds: new Set(),
  recipientSuggestions: [],
  recipientSuggestionIndex: -1,
  recipientSuggestionSeq: 0,
  draftMatchSeq: 0,
  contactNameParticipantPhone: "",
  contactNameEditingConversationId: null,
  groupNameEditingConversationId: null,
  groupMemberSourceConversationId: null,
  groupMemberOriginalPhones: [],
  groupMemberDraft: [],
  groupMemberSuggestions: [],
  groupMemberSuggestionIndex: -1,
  groupMemberSuggestionSeq: 0,
  groupMemberContactEditingPhone: "",
  columnWidths: { left: 340, right: 330 },
  uploadedMedia: [],
  mediaUploadProgress: [],
  nextMediaUploadProgressId: 1,
  isUploadingMedia: false,
  selectedConversationIds: new Set(),
  conversationPressTimer: null,
  conversationPressTargetId: null,
  conversationSwipe: null,
  suppressConversationClickUntil: 0,
  conversationListPointerDownUntil: 0,
  reactionTargetId: null,
  reactionPressTimer: null,
  reactionPressPointerId: null,
  reactionPressStartX: 0,
  reactionPressStartY: 0,
  reactionLongPressTriggered: false,
  sendPressTimer: null,
  sendHoldTriggered: false,
  attachPressTimer: null,
  attachHoldTriggered: false,
  faxFile: null,
  nativeKeyboardInset: 0,
  pullRefresh: null,
  isRefreshingFromPull: false,
  layoutResizeObserver: null,
  pendingPassiveMessageRender: false,
  pendingPassiveMessageScrollMode: "preserve",
  messageBottomStickToken: 0,
  messageBottomStickActive: false,
  messageLayoutToken: 0,
  messageRenderGeneration: 0,
  messageDomConversationId: null,
  renderedInboundConversationId: null,
  renderedInboundMessageId: null,
  renderedInboundWatermarkReady: false,
  messageUserIntentGeneration: 0,
  messageAnchorCaptureFrame: null,
  messageLayoutFrame: null,
  layoutResizeFrame: null,
  pendingLayoutViewportState: null,
  layoutResizeViewportCaptured: false,
  layoutResizeNeedsColumns: false,
  visualViewportFrame: null,
  messageUserScrolledAwayFromBottom: false,
  messageUserScrollIntent: false,
  messageBottomStickStartedAt: 0,
  messageScrollAnchor: null,
  pendingNewMessageCount: 0,
  pendingNewMessageConversationId: null,
  messageSelectAllTarget: null,
  messageSelectAllUntil: 0,
  messageSelectionGuard: false,
  lastVisualViewportHeight: 0,
  maxVisualViewportHeight: 0,
  lastLayoutKeyboardInset: 0,
  composerTouchStartY: 0,
  composerInputScrollGuard: null,
  audioContext: null,
  audioUnlocked: false,
  latestInboundSoundKey: "",
  receiveSoundPrimed: false,
  soundSettings: {
    sendEnabled: true,
    sendTone: "ascending",
    receiveMode: "auto",
    receiveTone: "chime",
    volume: 0.45,
  },
  twoFactor: null,
  twoFactorSetup: null,
  twoFactorBackupCodes: [],
  limitedUsers: [],
  language: "en",
  hotkeysEnabled: true,
  hotkeys: {},
  setupWizard: {
    open: false,
    automatic: false,
    busy: false,
    stepIndex: 0,
    settings: null,
    draftSettings: {},
    provider: "telnyx",
    connectionTest: null,
    senderPhone: "",
    senderLabel: "",
    senderProvider: "telnyx",
    restoreFocus: null,
    initialViewPending: false,
    initialConversationId: null,
  },
};

const els = {
  appShell: document.querySelector(".app-shell"),
  threadPane: document.querySelector(".thread-pane"),
  threadHeader: document.querySelector(".thread-header"),
  conversationList: document.querySelector("#conversationList"),
  conversationSearch: document.querySelector("#conversationSearch"),
  conversationSearchClear: document.querySelector("#conversationSearchClear"),
  pullRefreshIndicator: document.querySelector("#pullRefreshIndicator"),
  statStrip: document.querySelector("#statStrip"),
  categoryTabs: document.querySelectorAll(".category-tab"),
  themeToggle: document.querySelector("#themeToggle"),
  settingsButton: document.querySelector("#settingsButton"),
  settingsModal: document.querySelector("#settingsModal"),
  settingsForm: document.querySelector("#settingsForm"),
  settingsNav: document.querySelector("#settingsNav"),
  securitySettings: document.querySelector("#securitySettings"),
  settingsSections: document.querySelector("#settingsSections"),
  settingsClose: document.querySelector("#settingsClose"),
  settingsCancel: document.querySelector("#settingsCancel"),
  settingsSetupButton: document.querySelector("#settingsSetupButton"),
  databaseDownloadButton: document.querySelector("#databaseDownloadButton"),
  logoutButton: document.querySelector("#logoutButton"),
  statsButton: document.querySelector("#statsButton"),
  statsModal: document.querySelector("#statsModal"),
  statsBody: document.querySelector("#statsBody"),
  statsPeriod: document.querySelector("#statsPeriod"),
  statsClose: document.querySelector("#statsClose"),
  setupWizardModal: document.querySelector("#setupWizardModal"),
  setupWizardCard: document.querySelector("#setupWizardCard"),
  setupWizardClose: document.querySelector("#setupWizardClose"),
  setupWizardStepLabel: document.querySelector("#setupWizardStepLabel"),
  setupWizardProgress: document.querySelector("#setupWizardProgress"),
  setupWizardHeading: document.querySelector("#setupWizardHeading"),
  setupWizardLead: document.querySelector("#setupWizardLead"),
  setupWizardContent: document.querySelector("#setupWizardContent"),
  setupWizardError: document.querySelector("#setupWizardError"),
  setupWizardSkip: document.querySelector("#setupWizardSkip"),
  setupWizardBack: document.querySelector("#setupWizardBack"),
  setupWizardNext: document.querySelector("#setupWizardNext"),
  themeColor: document.querySelector("#themeColor"),
  fromNumber: document.querySelector("#fromNumber"),
  threadKind: document.querySelector("#threadKind"),
  threadTitle: document.querySelector("#threadTitle"),
  mobileBackButton: document.querySelector("#mobileBackButton"),
  participantLine: document.querySelector("#participantLine"),
  branchReference: document.querySelector("#branchReference"),
  branchReferenceLink: document.querySelector("#branchReferenceLink"),
  contactNameToggle: document.querySelector("#contactNameToggle"),
  contactNameForm: document.querySelector("#contactNameForm"),
  contactNameInput: document.querySelector("#contactNameInput"),
  contactNameCancel: document.querySelector("#contactNameCancel"),
  groupNameToggle: document.querySelector("#groupNameToggle"),
  groupNameForm: document.querySelector("#groupNameForm"),
  groupNameInput: document.querySelector("#groupNameInput"),
  groupNameClear: document.querySelector("#groupNameClear"),
  groupNameCancel: document.querySelector("#groupNameCancel"),
  contactNameModal: document.querySelector("#contactNameModal"),
  contactNameModalForm: document.querySelector("#contactNameModalForm"),
  contactNameModalInput: document.querySelector("#contactNameModalInput"),
  contactNameModalClose: document.querySelector("#contactNameModalClose"),
  contactNameModalCancel: document.querySelector("#contactNameModalCancel"),
  groupMembersModal: document.querySelector("#groupMembersModal"),
  groupMembersClose: document.querySelector("#groupMembersClose"),
  groupMembersDone: document.querySelector("#groupMembersDone"),
  groupMembersSummary: document.querySelector("#groupMembersSummary"),
  groupMembersList: document.querySelector("#groupMembersList"),
  groupMemberAddForm: document.querySelector("#groupMemberAddForm"),
  groupMemberInput: document.querySelector("#groupMemberInput"),
  groupMemberSuggestions: document.querySelector("#groupMemberSuggestions"),
  groupMembersCreate: document.querySelector("#groupMembersCreate"),
  messageEditHistoryModal: document.querySelector("#messageEditHistoryModal"),
  messageEditHistoryBody: document.querySelector("#messageEditHistoryBody"),
  messageEditHistoryClose: document.querySelector("#messageEditHistoryClose"),
  messageEditHistoryDone: document.querySelector("#messageEditHistoryDone"),
  scheduleModal: document.querySelector("#scheduleModal"),
  scheduleForm: document.querySelector("#scheduleForm"),
  scheduleTime: document.querySelector("#scheduleTime"),
  scheduleClose: document.querySelector("#scheduleClose"),
  scheduleCancel: document.querySelector("#scheduleCancel"),
  faxModal: document.querySelector("#faxModal"),
  faxForm: document.querySelector("#faxForm"),
  faxClose: document.querySelector("#faxClose"),
  faxCancel: document.querySelector("#faxCancel"),
  faxSend: document.querySelector("#faxSend"),
  faxToNumber: document.querySelector("#faxToNumber"),
  faxFromNumber: document.querySelector("#faxFromNumber"),
  faxFile: document.querySelector("#faxFile"),
  faxFilename: document.querySelector("#faxFilename"),
  recipientBar: document.querySelector("#recipientBar"),
  recipientFromNumber: document.querySelector("#recipientFromNumber"),
  recipientChips: document.querySelector("#recipientChips"),
  recipientInput: document.querySelector("#recipientInput"),
  recipientSuggestions: document.querySelector("#recipientSuggestions"),
  messages: document.querySelector("#messages"),
  newMessagesButton: null,
  composer: document.querySelector(".composer"),
  sharedDraft: document.querySelector("#sharedDraft"),
  sharedDraftTitle: document.querySelector("#sharedDraftTitle"),
  sharedDraftText: document.querySelector("#sharedDraftText"),
  sharedDraftNotice: document.querySelector("#sharedDraftNotice"),
  sharedDraftHint: document.querySelector("#sharedDraftHint"),
  sharedDraftUse: document.querySelector("#sharedDraftUse"),
  sharedDraftDiscard: document.querySelector("#sharedDraftDiscard"),
  messageText: document.querySelector("#messageText"),
  messageCounter: document.querySelector("#messageCounter"),
  mediaUrls: document.querySelector("#mediaUrls"),
  mediaFiles: document.querySelector("#mediaFiles"),
  uploadButton: document.querySelector("#uploadButton"),
  uploadList: document.querySelector("#uploadList"),
  composerError: document.querySelector("#composerError"),
  sendButton: document.querySelector("#sendButton"),
  dealtButton: document.querySelector("#dealtButton"),
  archiveButton: document.querySelector("#archiveButton"),
  newConversationButton: document.querySelector("#newConversationButton"),
  mobilePanelButton: document.querySelector("#mobilePanelButton"),
  toggleDetailsButton: document.querySelector("#toggleDetailsButton"),
  detailRail: document.querySelector(".detail-rail"),
  mobileDetailCloseButton: document.querySelector("#mobileDetailCloseButton"),
  identityList: document.querySelector("#identityList"),
  addIdentityButton: document.querySelector("#addIdentityButton"),
  identityAddForm: document.querySelector("#identityAddForm"),
  identityAddPhone: document.querySelector("#identityAddPhone"),
  identityAddLabel: document.querySelector("#identityAddLabel"),
  identityAddProvider: document.querySelector("#identityAddProvider"),
  identityAddCancel: document.querySelector("#identityAddCancel"),
  contactSearch: document.querySelector("#contactSearch"),
  contactResults: document.querySelector("#contactResults"),
  syncPhoneContactsButton: document.querySelector("#syncPhoneContactsButton"),
  syncContactsButton: document.querySelector("#syncContactsButton"),
  lightbox: document.querySelector("#lightbox"),
  lightboxImage: document.querySelector("#lightboxImage"),
  lightboxClose: document.querySelector("#lightboxClose"),
  lightboxPrev: document.querySelector("#lightboxPrev"),
  lightboxNext: document.querySelector("#lightboxNext"),
  reactionMenu: document.querySelector("#reactionMenu"),
  columnResizers: document.querySelectorAll(".column-resizer"),
  selectionToolbar: document.querySelector("#selectionToolbar"),
  selectionCount: document.querySelector("#selectionCount"),
  bulkReadButton: document.querySelector("#bulkReadButton"),
  bulkUnreadButton: document.querySelector("#bulkUnreadButton"),
  bulkHideButton: document.querySelector("#bulkHideButton"),
  selectionCancelButton: document.querySelector("#selectionCancelButton"),
  toast: document.querySelector("#toast"),
};

const COLUMN_WIDTHS_KEY = "textingColumnWidths";
const THREAD_CACHE_LIMIT = 6;
const LEGACY_THEME_KEY = "textingTheme";
const THEME_FAMILY_KEY = "textingThemeFamily";
const THEME_MODE_KEY = "textingThemeMode";
const THEME_FAMILIES = [
  {
    id: "switchboard",
    labelKey: "theme.switchboard_name",
    light: { metaColor: "#e6e8eb", nativeTheme: "light" },
    dark: { metaColor: "#0c1117", nativeTheme: "dark" },
  },
  {
    id: "console",
    labelKey: "theme.console_name",
    light: { metaColor: "#f2f2ea", nativeTheme: "light" },
    dark: { metaColor: "#000000", nativeTheme: "dark" },
  },
  {
    id: "midnight",
    labelKey: "theme.midnight_name",
    light: { metaColor: "#d8efff", nativeTheme: "light" },
    dark: { metaColor: "#00005f", nativeTheme: "dark" },
  },
  {
    id: "papyrus",
    labelKey: "theme.papyrus_name",
    light: { metaColor: "#ead9b3", nativeTheme: "light" },
    dark: { metaColor: "#231b13", nativeTheme: "dark" },
  },
  {
    id: "unicorn",
    labelKey: "theme.unicorn_name",
    light: { metaColor: "#f9dbea", nativeTheme: "light" },
    dark: { metaColor: "#1c1019", nativeTheme: "dark" },
  },
];
const SCHEDULE_TIME_KEY = "textingScheduleTime";
const STATS_PERIOD_KEY = "textingStatsPeriod";
const MIN_AUTO_REFRESH_SECONDS = 5;
const SEND_HOLD_MS = 550;
const ATTACH_HOLD_MS = SEND_HOLD_MS;
const MESSAGE_SPARKLE_MS = 2100;
const SEND_NOW_SYMBOL = "➤";
const SCHEDULE_SEND_SYMBOL = "◷";
const STATS_PERIOD_OPTIONS = [
  { value: "all", labelKey: "stats.period_all" },
  { value: "today", labelKey: "stats.period_today" },
  { value: "7d", labelKey: "stats.period_7d" },
  { value: "last_week", labelKey: "stats.period_last_week" },
  { value: "30d", labelKey: "stats.period_30d" },
  { value: "this_month", labelKey: "stats.period_this_month" },
  { value: "last_month", labelKey: "stats.period_last_month" },
  { value: "ytd", labelKey: "stats.period_ytd" },
  { value: "last_year", labelKey: "stats.period_last_year" },
];
const SOUND_TONES = new Set(["ascending", "chime", "pop", "bell"]);
const REACTION_INVISIBLE_PATTERN = /[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g;
const REACTION_SPACING_PATTERN = /[\u00A0\u1680\u180E\u2000-\u200A\u202F\u205F\u3000]/g;
const REACTION_WORDS = new Map([
  ["liked", "👍"],
  ["loved", "❤️"],
  ["disliked", "👎"],
  ["laughed at", "😂"],
  ["emphasized", "‼️"],
  ["questioned", "❓"],
]);
const MESSAGE_REACTION_OPTIONS = [
  { action: "liked", icon: "👍", labelKey: "message.react_like" },
  { action: "loved", icon: "❤️", labelKey: "message.react_love" },
  { action: "laughed at", icon: "😂", labelKey: "message.react_laugh" },
  { action: "emphasized", icon: "‼️", labelKey: "message.react_emphasize" },
  { action: "questioned", icon: "❓", labelKey: "message.react_question" },
  { action: "disliked", icon: "👎", labelKey: "message.react_dislike" },
];
const REACTION_SYMBOLS = new Set(["👍", "👎", "❤️", "❤", "😂", "🤣", "😆", "‼️", "!!", "?", "❓"]);
const COLUMN_LIMITS = {
  leftMin: 260,
  leftMax: 560,
  rightMin: 260,
  rightMax: 520,
  threadMin: 320,
  handleWidth: 6,
};
const HOTKEY_DEFAULTS = {
  new_conversation: "n",
  focus_search: "/",
  focus_message: "m",
  toggle_read: "r",
  archive: "h",
  toggle_details: "p",
  next_thread: "j",
  previous_thread: "k",
};
const SETUP_WIZARD_STEPS = [
  { id: "provider", labelKey: "setup.step_provider", titleKey: "setup.provider_title", leadKey: "setup.provider_lead" },
  { id: "credentials", labelKey: "setup.step_credentials", titleKey: "setup.credentials_title", leadKey: "setup.credentials_lead" },
  { id: "sender", labelKey: "setup.step_sender", titleKey: "setup.sender_title", leadKey: "setup.sender_lead" },
  { id: "apps", labelKey: "setup.step_apps", titleKey: "setup.apps_title", leadKey: "setup.apps_lead" },
  { id: "review", labelKey: "setup.step_review", titleKey: "setup.review_title", leadKey: "setup.review_lead" },
];
const HOTKEY_COMMANDS = {
  new_conversation: () => startNewConversation(),
  focus_search: () => focusAndSelect(els.conversationSearch),
  focus_message: () => focusAndSelect(els.messageText),
  toggle_read: () => toggleCurrentConversationRead(),
  archive: () => {
    if (!state.currentConversation) return;
    setCurrentConversationArchived(!Boolean(state.currentConversation.is_archived));
  },
  toggle_details: () => toggleDetailsPanel(),
  next_thread: () => openAdjacentConversation(1),
  previous_thread: () => openAdjacentConversation(-1),
};
const I18N = {
  en: {
    "app.title": "Switchboard",
    "settings.title": "Settings",
    "notifications.phone_settings": "Phone notification controls",
    "settings.description": "Changes are saved in Switchboard's local database. .env values are used as install defaults.",
    "settings.close": "Close settings",
    "settings.empty": "No settings are available.",
    "settings.saved": "Settings saved.",
    "settings.download_database": "Download DB",
    "settings.sign_out": "Sign out",
    "setup.launch": "Setup guide",
    "setup.title": "Set up Switchboard",
    "setup.description": "Connect a provider, add a sender number, and choose optional apps.",
    "setup.close": "Close setup guide",
    "setup.progress": "Setup progress",
    "setup.step_count": "Step {current} of {total}",
    "setup.step_provider": "Provider",
    "setup.step_credentials": "Credentials",
    "setup.step_sender": "Sender",
    "setup.step_apps": "Apps",
    "setup.step_review": "Review",
    "setup.required": "Required",
    "setup.required_incoming": "Required for incoming",
    "setup.optional": "Optional",
    "setup.provider_title": "Choose your messaging provider",
    "setup.provider_lead": "Switchboard sends through Telnyx or Twilio. You can add the other provider later in Settings.",
    "setup.provider_card": "Messaging provider",
    "setup.telnyx_help": "Use a Telnyx API key for outgoing messages and a public key to verify incoming webhooks.",
    "setup.twilio_help": "Use your Twilio account SID and auth token for messaging and signed webhooks.",
    "setup.credentials_title": "Add provider credentials",
    "setup.credentials_lead": "Secrets already supplied by .env or Settings stay in place when their fields are left blank.",
    "setup.credentials_card": "Provider credentials",
    "setup.telnyx_api_key": "Telnyx API key",
    "setup.telnyx_public_key": "Telnyx public key",
    "setup.twilio_account_sid": "Twilio account SID",
    "setup.twilio_auth_token": "Twilio auth token",
    "setup.secret_configured": "Already configured — leave blank to keep it",
    "setup.test_title": "Test connection",
    "setup.test_help": "Runs a read-only account request. It does not send a message or change provider data.",
    "setup.test": "Test connection",
    "setup.testing": "Testing…",
    "setup.test_not_run": "Not tested yet",
    "setup.sender_title": "Add a sender number",
    "setup.sender_lead": "Choose the number people will text and copy the incoming webhook into your provider dashboard.",
    "setup.sender_card": "Sender number",
    "setup.sender_existing": "{count} active sender number(s) already configured.",
    "setup.sender_none": "No active sender number is configured yet.",
    "setup.sender_phone": "Phone number",
    "setup.sender_label": "Display label",
    "setup.sender_provider": "Provider",
    "setup.add_number": "Add number",
    "setup.webhook_title": "Incoming webhook",
    "setup.webhook_url": "Webhook URL",
    "setup.webhook_help": "Configure this exact HTTPS URL with your provider. Twilio Group MMS also needs an Event Streams inbound-message sink.",
    "setup.copy": "Copy",
    "setup.apps_title": "Choose optional apps",
    "setup.apps_lead": "Contacts, notifications, and voicemail transcription can be enabled now or later.",
    "setup.contacts_title": "Contacts",
    "setup.contacts_help": "Sync names from Fastmail or Google, or keep contacts local.",
    "setup.contacts_provider": "Contact provider",
    "setup.contacts_none": "None",
    "setup.fastmail_token": "Fastmail API token",
    "setup.google_client_id": "Google client ID",
    "setup.google_client_secret": "Google client secret",
    "setup.google_refresh_token": "Google refresh token",
    "setup.contacts_autosync": "Automatically sync contacts",
    "setup.ntfy_title": "ntfy notifications",
    "setup.ntfy_help": "Send new-message notifications to an ntfy topic URL.",
    "setup.ntfy_enable": "Enable ntfy",
    "setup.ntfy_endpoint": "ntfy endpoint",
    "setup.revai_title": "Rev.ai transcription",
    "setup.revai_help": "Transcribe completed voicemail recordings with Rev.ai.",
    "setup.revai_enable": "Enable Rev.ai",
    "setup.revai_token": "Rev.ai access token",
    "setup.revai_api_base": "Rev.ai API base",
    "setup.review_title": "Review your setup",
    "setup.review_lead": "Required items must be ready before finishing. Incoming messaging and optional apps can be completed later.",
    "setup.review_provider": "Messaging provider",
    "setup.review_credentials": "Provider credentials",
    "setup.review_sender": "Sender number",
    "setup.review_webhook": "Incoming webhook",
    "setup.review_apps": "Optional apps",
    "setup.ready": "Ready",
    "setup.needs_attention": "Needs attention",
    "setup.manual_step": "Manual step",
    "setup.saved_not_tested": "Saved, not tested",
    "setup.incoming_manual": "Signing credential configured. Confirm the URL is installed in your provider dashboard.",
    "setup.incoming_missing": "Add the incoming signing credential, then configure the URL in your provider dashboard.",
    "setup.no_optional_apps": "No optional apps enabled",
    "setup.finish_note": "You can run this guide again from Settings at any time.",
    "setup.back": "Back",
    "setup.next": "Next",
    "setup.skip": "Skip setup",
    "setup.finish": "Finish setup",
    "setup.dismissed": "Setup dismissed. You can reopen it from Settings.",
    "setup.completed": "Switchboard setup is complete.",
    "setup.provider_required": "Choose a messaging provider.",
    "setup.credentials_required": "Add the required provider credentials or configure them in .env.",
    "setup.sender_required": "Add at least one active sender number.",
    "setup.app_credentials_required": "Complete the required fields for the optional apps you enabled.",
    "setup.number_added": "Sender number added.",
    "security.title": "Security",
    "security.account": "Account",
    "security.account_help": "Change the sign-in name or set a new password.",
    "security.username": "Username",
    "security.new_password": "New password",
    "security.confirm_password": "Confirm password",
    "security.save_account": "Save account",
    "security.account_saved": "Account updated.",
    "security.2fa": "Two-factor authentication",
    "security.2fa_enabled": "Enabled",
    "security.2fa_disabled": "Off",
    "security.2fa_env": "Configured in .env",
    "security.current_password": "Current password",
    "security.current_password_placeholder": "Current password",
    "security.auth_code": "Authenticator or backup code",
    "security.auth_code_placeholder": "123456 or backup code",
    "security.start_setup": "Add 2FA",
    "security.verify_enable": "Verify and enable",
    "security.regenerate_backup": "New backup codes",
    "security.disable": "Disable 2FA",
    "security.setup_secret": "Authenticator secret",
    "security.setup_uri": "Authenticator URI",
    "security.scan_qr": "Scan this QR code",
    "security.manual_secret": "Manual setup code",
    "security.backup_codes": "Backup codes",
    "security.backup_codes_note": "Save these now. They will not be shown again.",
    "security.setup_help": "Enter this secret in your authenticator app, then type the current code.",
    "security.unavailable": "Set up app sign-in before enabling 2FA.",
    "security.enabled": "Two-factor authentication is enabled.",
    "security.disabled": "Two-factor authentication is off.",
    "security.env_note": "This is controlled by .env and cannot be disabled from Settings.",
    "security.enabled_toast": "2FA enabled.",
    "security.disabled_toast": "2FA disabled.",
    "security.backup_regenerated": "Backup codes regenerated.",
    "security.disable_confirm": "Disable two-factor authentication?",
    "security.copy": "Copy",
    "security.copied": "Copied.",
    "users.title": "Limited users",
    "users.help": "Give each user access to exactly one sender number. Limited users cannot open global settings.",
    "users.username": "Username",
    "users.password": "Password",
    "users.new_password": "New password (optional)",
    "users.assigned_number": "Assigned number",
    "users.active": "Active",
    "users.add": "Add user",
    "users.save": "Save user",
    "users.remove": "Remove user",
    "users.added": "Limited user added.",
    "users.saved": "Limited user saved.",
    "users.removed": "Limited user removed.",
    "users.remove_confirm": "Remove this limited user?",
    "users.assignment_badge": "{users}",
    "users.assignment_title": "Limited-user assignment: {users}",
    "preferences.title": "Preferences",
    "preferences.description": "Adjust your appearance and reading preferences, or sign out. Your account is limited to its assigned number.",
    "preferences.appearance": "Appearance",
    "preferences.theme_family": "Theme",
    "preferences.theme_mode": "Mode",
    "preferences.light": "Light",
    "preferences.dark": "Dark",
    "preferences.reading": "Reading",
    "preferences.mark_read_on_open": "Mark thread read when opened",
    "preferences.mark_read_on_open_help": "Automatically mark messages read for your account after opening a conversation.",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.remove": "Remove",
    "common.saved": "Saved.",
    "source.not_set": "Not set",
    "source.saved": "Saved",
    "source.env": ".env",
    "source.default": "Default",
    "theme.light": "Use light mode",
    "theme.dark": "Use dark mode",
    "theme.switchboard_name": "Switchboard",
    "theme.console_name": "Console",
    "theme.midnight_name": "Midnight Commander",
    "theme.papyrus_name": "Papyrus",
    "theme.unicorn_name": "Unicorn",
    "search.placeholder": "Search",
    "search.clear": "Clear search",
    "category.aria": "Thread category",
    "category.inbox": "Inbox",
    "category.drafts": "Drafts",
    "conversation.no_drafts": "No unsent drafts.",
    "category.unread": "Unread",
    "category.hidden": "Hidden",
    "category.hidden_count": "Hidden ({count})",
    "category.unread_count": "Unread ({count})",
    "stats.threads": "Threads",
    "stats.texts": "Texts",
    "stats.media": "Media",
    "stats.people": "People",
    "stats.title": "Stats",
    "stats.description": "Message and conversation totals.",
    "stats.close": "Close stats",
    "stats.loading": "Loading stats...",
    "stats.empty": "No data in this period.",
    "stats.period": "Period",
    "stats.period_all": "All time",
    "stats.period_today": "Today",
    "stats.period_7d": "Last 7 days",
    "stats.period_last_week": "Last week",
    "stats.period_30d": "Last 30 days",
    "stats.period_this_month": "This month",
    "stats.period_last_month": "Last month",
    "stats.period_ytd": "This year so far",
    "stats.period_last_year": "Last year",
    "stats.totals": "Totals",
    "stats.by_status": "By status",
    "stats.by_source": "By source",
    "stats.by_type": "By type",
    "stats.by_direction": "By direction",
    "stats.recent": "Recent days",
    "stats.timeline": "Activity",
    "stats.timeline_by": "{metric} by {bucket}",
    "stats.bucket_hour": "hour",
    "stats.bucket_day": "day",
    "stats.bucket_month": "month",
    "stats.inbox_conversations": "Inbox",
    "stats.hidden_conversations": "Hidden",
    "stats.unread_conversations": "Unread",
    "stats.inbound_messages": "Inbound",
    "stats.outbound_messages": "Outbound",
    "stats.voicemails": "Voicemails",
    "stats.failed_messages": "Failed",
    "stats.pending_messages": "Pending",
    "refresh.pull": "Pull to refresh",
    "refresh.release": "Release to refresh",
    "refresh.refreshing": "Refreshing...",
    "refresh.updated": "Updated.",
    "selection.actions": "Selection actions",
    "selection.count": "{count} selected",
    "selection.none": "Select at least one thread.",
    "selection.updated": "{count} updated.",
    "conversation.new": "New conversation",
    "conversation.back": "Back to conversations",
    "conversation.actions": "Conversation actions",
    "conversation.read": "Read",
    "conversation.unread": "Unread",
    "conversation.mark_read": "Mark read",
    "conversation.mark_unread": "Mark unread",
    "conversation.hide": "Hide",
    "conversation.unhide": "Unhide",
    "conversation.unknown": "Unknown",
    "conversation.you": "You: ",
    "conversation.draft": "Draft: ",
    "conversation.failed": "Failed: {detail}",
    "conversation.could_not_deliver": "Could not deliver",
    "conversation.loading_more": "Loading more...",
    "conversation.first_imported": "First imported thread reached",
    "conversation.searching": "Searching",
    "conversation.no_results": "No results",
    "conversation.archived": "Archived to Hidden.",
    "conversation.unarchived": "Moved to Inbox.",
    "conversation.marked_read": "Marked read.",
    "conversation.marked_unread": "Marked unread.",
    "conversation.newer_message_unread": "A newer message arrived. Review it before marking this thread read.",
    "conversation.existing_group": "Opened existing group.",
    "thread.conversation": "Conversation",
    "thread.select": "Select a thread",
    "thread.new": "New",
    "thread.group": "Group MMS",
    "thread.direct": "Direct",
    "panel.label": "Panel",
    "panel.expand_label": "Panel ‹",
    "panel.collapse_label": "Panel ›",
    "panel.show": "Show sender identities and contacts",
    "panel.hide": "Hide sender identities and contacts",
    "panel.close": "Close panel",
    "contact.name": "Name",
    "contact.rename": "Rename",
    "contact.name_placeholder": "Contact name",
    "contact.enter_name": "Enter a contact name.",
    "contact.saved_synced": "Saved to contacts.",
    "contact.saved_local": "Saved locally. Configure contact sync to publish changes.",
    "group.name": "Name group",
    "group.rename": "Rename group",
    "group.members": "Members:",
    "group.members_title": "Group members",
    "group.members_open": "View all group members",
    "group.members_count": "{count} members",
    "group.more_members": "{count} more members",
    "group.unnamed_member": "Unnamed member",
    "group.you": "You",
    "group.rename_member": "Name or rename {name}",
    "group.member_color": "Color for {name}",
    "group.color_saved": "Member color saved.",
    "group.close": "Close",
    "group.branch_note": "Member changes create a separate group conversation. The original conversation and its messages stay unchanged.",
    "group.add_member": "Add a member",
    "group.add": "Add",
    "group.remove_member": "Remove {name}",
    "group.cannot_remove_self": "You can't remove your own number.",
    "group.minimum_members": "A conversation needs at least one other member.",
    "group.member_is_sender": "The sender number cannot also be a group member.",
    "group.no_changes": "Add or remove a member first.",
    "group.create_branch": "Start new group",
    "group.create_direct_branch": "Start new conversation",
    "group.branch_created": "New group started. The original conversation was not changed.",
    "group.direct_branch_created": "New conversation started. The original group was not changed.",
    "group.branch_created_name_warning": "New group started, but its name could not be copied: {detail}",
    "group.existing_membership": "Opened the existing conversation with these members.",
    "group.branched_from": "Branched from",
    "group.open_original": "Open original conversation: {title}",
    "group.name_placeholder": "Group name",
    "group.enter_name": "Enter a group name.",
    "group.saved": "Group name saved.",
    "group.cleared": "Group name removed.",
    "recipient.add": "Add recipient",
    "recipient.needs_phone": "Recipient needs a phone number.",
    "recipient.add_one": "Add a recipient.",
    "recipient.text_number": "New text to {number}",
    "messages.aria": "Messages",
    "messages.empty": "No messages yet.",
    "messages.load_older": "Load older ({count})",
    "messages.loading": "Loading messages",
    "messages.new": "New messages",
    "messages.new_count": "New messages ({count})",
    "message.reaction_preview": "{icon}",
    "message.reaction_badge": "{name} reacted",
    "message.reaction_badge_count": "{name} +{count} reacted",
    "message.react": "React",
    "message.react_like": "Like",
    "message.react_love": "Love",
    "message.react_laugh": "Laugh",
    "message.react_emphasize": "Emphasize",
    "message.react_question": "Question",
    "message.react_dislike": "Dislike",
    "message.react_requires_text": "You can react to text messages.",
    "message.react_failed": "Could not send reaction.",
    "message.send_failed": "Send failed",
    "message.retry": "Retry",
    "message.retrying": "Retrying…",
    "message.retried": "Message sent again.",
    "message.retry_media_unavailable": "This message has media that can’t be sent again.",
    "message.delivery_unconfirmed": "Delivery unconfirmed",
    "message.voicemail": "Voicemail",
    "message.fax": "Fax",
    "message.edited": "Edited",
    "message.edited_at": "Edited {time}",
    "message.previous_versions": "Previous versions",
    "message.edit_history": "Message edit history",
    "message.current_version": "Current version",
    "message.original_version": "Original",
    "message.version_number": "Version {number}",
    "message.changes_from_previous": "Changes from the previous version",
    "message.added": "Added",
    "message.removed": "Removed",
    "composer.from": "From",
    "composer.message": "Message",
    "composer.media_urls": "Media URLs",
    "composer.upload": "Upload media",
    "composer.send": "Send",
    "composer.requires_content": "Message text or attachment is required.",
    "shared_draft.title": "Shared draft",
    "shared_draft.use": "Use draft",
    "shared_draft.discard": "Discard",
    "shared_draft.discard_title": "Discard this shared draft for everyone",
    "shared_draft.notice": "Visible to everyone who can view this thread. Stays until discarded, even after sending.",
    "shared_draft.composer_busy": "Clear your message and attachments to use this draft.",
    "shared_draft.discarded": "Shared draft discarded.",
    "schedule.title": "Schedule send",
    "schedule.send_at": "Send at",
    "schedule.queue": "Queue",
    "schedule.queued": "Message queued.",
    "schedule.queued_for": "Queued for {time}",
    "schedule.cancel": "Cancel",
    "schedule.cancelled": "Scheduled message canceled.",
    "schedule.send_now": "Send Now",
    "schedule.sent_now": "Queued message sent.",
    "schedule.send_now_failed": "Queued send failed.",
    "schedule.choose_time": "Choose a send time.",
    "schedule.future_time": "Choose a future time.",
    "fax.title": "Send fax",
    "fax.to": "To",
    "fax.document": "Document",
    "fax.choose_document": "Choose PDF or image",
    "fax.no_document": "Choose a fax document.",
    "fax.no_recipient": "Enter a fax recipient.",
    "fax.send": "Send Fax",
    "fax.sent": "Fax queued.",
    "fax.long_press": "Long press to send fax",
    "upload.default": "Upload",
    "upload.uploading": "Uploading",
    "upload.progress": "{percent}%",
    "upload.one": "Media uploaded.",
    "upload.many": "{count} files uploaded.",
    "attachment.image": "Image",
    "attachment.file": "Attachment",
    "attachment.pdf": "PDF",
    "attachment.processing": "Processing attachment…",
    "attachment.unavailable": "Attachment unavailable",
    "tabs.numbers": "Numbers",
    "tabs.contacts": "Contacts",
    "identities.heading": "Sender Identities",
    "identities.add": "Add number",
    "identities.add_submit": "Add number",
    "identities.phone": "Phone number",
    "identities.provider": "Provider",
    "identities.label_optional": "Optional label",
    "identities.added": "Number added.",
    "identities.settings_help": "Add sender numbers here or from the Numbers sidebar. Existing .env numbers remain available.",
    "identities.label": "Identity label",
    "identities.color": "Identity color",
    "identities.autoreply": "Vacation reply",
    "identities.autoreply_enabled": "Enable",
    "identities.autoreply_message": "Auto-reply message",
    "identities.autoreply_placeholder": "Thanks for reaching out. I'm away right now and will reply when I can.",
    "identities.autoreply_cooldown": "Cooldown hours",
    "identities.autoreply_on": "On",
    "identities.autoreply_off": "Off",
    "identities.default_from": "Default From",
    "identities.discard_confirm": "Discard unsaved number changes?",
    "voice.heading": "Calls",
    "voice.forwarding": "Call forwarding",
    "voice.forward_calls": "Forward incoming calls",
    "voice.forward_to": "Forward to",
    "voice.forward_timeout": "Ring seconds",
    "voice.voicemail": "Record voicemail",
    "voice.voicemail_heading": "Voicemail",
    "voice.greeting": "Voicemail greeting",
    "voice.greeting_recording": "Greeting recording",
    "voice.upload_greeting": "Upload recording",
    "voice.greeting_uploaded": "Greeting recording uploaded.",
    "contacts.sync": "Sync",
    "contacts.phone_sync": "Phone",
    "contacts.find": "Find contact",
    "contacts.add": "Add",
    "contacts.synced": "Synced {count} contacts.",
    "contacts.phone_unavailable": "Phone contacts are available in the Android app.",
    "contacts.phone_permission_denied": "Allow contact access to import phone contacts.",
    "lightbox.preview": "Image preview",
    "lightbox.close": "Close image preview",
    "lightbox.previous": "Previous image",
    "lightbox.next": "Next image",
    "status.delivery_failed": "Failed",
    "status.delivery_unconfirmed": "Unconfirmed",
    "status.queued": "Queued",
    "status.scheduled": "Scheduled",
    "status.sending": "Sending",
    "status.sent": "Sent",
    "status.delivered": "Delivered",
    "status.received": "Received",
    "status.imported": "Imported",
  },
  es: {
    "app.title": "Switchboard",
    "settings.title": "Ajustes",
    "notifications.phone_settings": "Controles de notificaciones del teléfono",
    "settings.description": "Los cambios se guardan en la base de datos local de Switchboard. Los valores de .env se usan como valores iniciales de instalación.",
    "settings.close": "Cerrar ajustes",
    "settings.empty": "No hay ajustes disponibles.",
    "settings.saved": "Ajustes guardados.",
    "settings.download_database": "Descargar DB",
    "settings.sign_out": "Cerrar sesión",
    "setup.launch": "Guía de configuración",
    "setup.title": "Configurar Switchboard",
    "setup.description": "Conecta un proveedor, agrega un número remitente y elige aplicaciones opcionales.",
    "setup.close": "Cerrar la guía de configuración",
    "setup.progress": "Progreso de configuración",
    "setup.step_count": "Paso {current} de {total}",
    "setup.step_provider": "Proveedor",
    "setup.step_credentials": "Credenciales",
    "setup.step_sender": "Remitente",
    "setup.step_apps": "Aplicaciones",
    "setup.step_review": "Revisión",
    "setup.required": "Obligatorio",
    "setup.required_incoming": "Obligatorio para recibir",
    "setup.optional": "Opcional",
    "setup.provider_title": "Elige tu proveedor de mensajería",
    "setup.provider_lead": "Switchboard envía mediante Telnyx o Twilio. Puedes agregar el otro proveedor más tarde en Ajustes.",
    "setup.provider_card": "Proveedor de mensajería",
    "setup.telnyx_help": "Usa una clave API de Telnyx para enviar y una clave pública para verificar webhooks entrantes.",
    "setup.twilio_help": "Usa el SID de cuenta y el token de autenticación de Twilio para mensajería y webhooks firmados.",
    "setup.credentials_title": "Agregar credenciales del proveedor",
    "setup.credentials_lead": "Los secretos definidos en .env o Ajustes se conservan si dejas sus campos vacíos.",
    "setup.credentials_card": "Credenciales del proveedor",
    "setup.telnyx_api_key": "Clave API de Telnyx",
    "setup.telnyx_public_key": "Clave pública de Telnyx",
    "setup.twilio_account_sid": "SID de cuenta de Twilio",
    "setup.twilio_auth_token": "Token de autenticación de Twilio",
    "setup.secret_configured": "Ya configurado; déjalo vacío para conservarlo",
    "setup.test_title": "Probar conexión",
    "setup.test_help": "Ejecuta una consulta de solo lectura. No envía mensajes ni modifica datos del proveedor.",
    "setup.test": "Probar conexión",
    "setup.testing": "Probando…",
    "setup.test_not_run": "Aún no probada",
    "setup.sender_title": "Agregar un número remitente",
    "setup.sender_lead": "Elige el número que recibirá mensajes y copia el webhook entrante en el panel del proveedor.",
    "setup.sender_card": "Número remitente",
    "setup.sender_existing": "Ya hay {count} número(s) remitente(s) activos.",
    "setup.sender_none": "Todavía no hay un número remitente activo.",
    "setup.sender_phone": "Número de teléfono",
    "setup.sender_label": "Etiqueta visible",
    "setup.sender_provider": "Proveedor",
    "setup.add_number": "Agregar número",
    "setup.webhook_title": "Webhook entrante",
    "setup.webhook_url": "URL del webhook",
    "setup.webhook_help": "Configura esta URL HTTPS exacta con tu proveedor. Los MMS grupales de Twilio también necesitan un receptor de Event Streams.",
    "setup.copy": "Copiar",
    "setup.apps_title": "Elegir aplicaciones opcionales",
    "setup.apps_lead": "Puedes activar contactos, notificaciones y transcripción ahora o más tarde.",
    "setup.contacts_title": "Contactos",
    "setup.contacts_help": "Sincroniza nombres desde Fastmail o Google, o conserva contactos locales.",
    "setup.contacts_provider": "Proveedor de contactos",
    "setup.contacts_none": "Ninguno",
    "setup.fastmail_token": "Token API de Fastmail",
    "setup.google_client_id": "ID de cliente de Google",
    "setup.google_client_secret": "Secreto de cliente de Google",
    "setup.google_refresh_token": "Token de actualización de Google",
    "setup.contacts_autosync": "Sincronizar contactos automáticamente",
    "setup.ntfy_title": "Notificaciones ntfy",
    "setup.ntfy_help": "Envía notificaciones de mensajes nuevos a una URL de tema ntfy.",
    "setup.ntfy_enable": "Activar ntfy",
    "setup.ntfy_endpoint": "Endpoint de ntfy",
    "setup.revai_title": "Transcripción Rev.ai",
    "setup.revai_help": "Transcribe grabaciones de buzón de voz completadas con Rev.ai.",
    "setup.revai_enable": "Activar Rev.ai",
    "setup.revai_token": "Token de acceso de Rev.ai",
    "setup.revai_api_base": "Base de API de Rev.ai",
    "setup.review_title": "Revisar la configuración",
    "setup.review_lead": "Los elementos obligatorios deben estar listos. Los mensajes entrantes y aplicaciones opcionales pueden completarse luego.",
    "setup.review_provider": "Proveedor de mensajería",
    "setup.review_credentials": "Credenciales del proveedor",
    "setup.review_sender": "Número remitente",
    "setup.review_webhook": "Webhook entrante",
    "setup.review_apps": "Aplicaciones opcionales",
    "setup.ready": "Listo",
    "setup.needs_attention": "Requiere atención",
    "setup.manual_step": "Paso manual",
    "setup.saved_not_tested": "Guardado, sin probar",
    "setup.incoming_manual": "Credencial de firma configurada. Confirma que la URL esté instalada en el panel del proveedor.",
    "setup.incoming_missing": "Agrega la credencial de firma entrante y configura la URL en el panel del proveedor.",
    "setup.no_optional_apps": "No hay aplicaciones opcionales activas",
    "setup.finish_note": "Puedes volver a ejecutar esta guía desde Ajustes en cualquier momento.",
    "setup.back": "Atrás",
    "setup.next": "Siguiente",
    "setup.skip": "Omitir configuración",
    "setup.finish": "Finalizar configuración",
    "setup.dismissed": "Configuración omitida. Puedes reabrirla desde Ajustes.",
    "setup.completed": "La configuración de Switchboard está completa.",
    "setup.provider_required": "Elige un proveedor de mensajería.",
    "setup.credentials_required": "Agrega las credenciales obligatorias o configúralas en .env.",
    "setup.sender_required": "Agrega al menos un número remitente activo.",
    "setup.app_credentials_required": "Completa los campos obligatorios de las aplicaciones activadas.",
    "setup.number_added": "Número remitente agregado.",
    "security.title": "Seguridad",
    "security.account": "Cuenta",
    "security.account_help": "Cambia el usuario de inicio de sesión o define una contraseña nueva.",
    "security.username": "Usuario",
    "security.new_password": "Contraseña nueva",
    "security.confirm_password": "Confirmar contraseña",
    "security.save_account": "Guardar cuenta",
    "security.account_saved": "Cuenta actualizada.",
    "security.2fa": "Autenticación de dos factores",
    "security.2fa_enabled": "Activa",
    "security.2fa_disabled": "Inactiva",
    "security.2fa_env": "Configurada en .env",
    "security.current_password": "Contraseña actual",
    "security.current_password_placeholder": "Contraseña actual",
    "security.auth_code": "Código o código de respaldo",
    "security.auth_code_placeholder": "123456 o respaldo",
    "security.start_setup": "Agregar 2FA",
    "security.verify_enable": "Verificar y activar",
    "security.regenerate_backup": "Nuevos códigos",
    "security.disable": "Desactivar 2FA",
    "security.setup_secret": "Secreto del autenticador",
    "security.setup_uri": "URI del autenticador",
    "security.scan_qr": "Escanea este código QR",
    "security.manual_secret": "Código manual",
    "security.backup_codes": "Códigos de respaldo",
    "security.backup_codes_note": "Guárdalos ahora. No se mostrarán otra vez.",
    "security.setup_help": "Ingresa este secreto en tu app autenticadora y escribe el código actual.",
    "security.unavailable": "Configura el inicio de sesión antes de activar 2FA.",
    "security.enabled": "La autenticación de dos factores está activa.",
    "security.disabled": "La autenticación de dos factores está inactiva.",
    "security.env_note": "Esto está controlado por .env y no se puede desactivar desde Ajustes.",
    "security.enabled_toast": "2FA activada.",
    "security.disabled_toast": "2FA desactivada.",
    "security.backup_regenerated": "Códigos de respaldo regenerados.",
    "security.disable_confirm": "¿Desactivar la autenticación de dos factores?",
    "security.copy": "Copiar",
    "security.copied": "Copiado.",
    "common.save": "Guardar",
    "common.cancel": "Cancelar",
    "common.remove": "Quitar",
    "common.saved": "Guardado.",
    "source.not_set": "Sin configurar",
    "source.saved": "Guardado",
    "source.env": ".env",
    "source.default": "Predeterminado",
    "theme.light": "Usar modo claro",
    "theme.dark": "Usar modo oscuro",
    "theme.switchboard_name": "Switchboard",
    "theme.console_name": "Consola",
    "theme.midnight_name": "Midnight Commander",
    "theme.papyrus_name": "Papiro",
    "theme.unicorn_name": "Unicorn",
    "search.placeholder": "Buscar",
    "search.clear": "Borrar búsqueda",
    "category.aria": "Categoría de conversaciones",
    "category.inbox": "Entrada",
    "category.drafts": "Borradores",
    "conversation.no_drafts": "No hay borradores sin enviar.",
    "category.unread": "No leídos",
    "category.hidden": "Ocultos",
    "category.hidden_count": "Ocultos ({count})",
    "category.unread_count": "No leídos ({count})",
    "stats.threads": "Hilos",
    "stats.texts": "Mensajes",
    "stats.media": "Media",
    "stats.people": "Personas",
    "stats.title": "Estadísticas",
    "stats.description": "Totales de mensajes y conversaciones.",
    "stats.close": "Cerrar estadísticas",
    "stats.loading": "Cargando estadísticas...",
    "stats.empty": "No hay datos en este período.",
    "stats.period": "Período",
    "stats.period_all": "Todo el tiempo",
    "stats.period_today": "Hoy",
    "stats.period_7d": "Últimos 7 días",
    "stats.period_last_week": "Semana pasada",
    "stats.period_30d": "Últimos 30 días",
    "stats.period_this_month": "Este mes",
    "stats.period_last_month": "Mes pasado",
    "stats.period_ytd": "Este año hasta ahora",
    "stats.period_last_year": "Año pasado",
    "stats.totals": "Totales",
    "stats.by_status": "Por estado",
    "stats.by_source": "Por origen",
    "stats.by_type": "Por tipo",
    "stats.by_direction": "Por dirección",
    "stats.recent": "Días recientes",
    "stats.timeline": "Actividad",
    "stats.timeline_by": "{metric} por {bucket}",
    "stats.bucket_hour": "hora",
    "stats.bucket_day": "día",
    "stats.bucket_month": "mes",
    "stats.inbox_conversations": "Entrada",
    "stats.hidden_conversations": "Ocultos",
    "stats.unread_conversations": "No leídos",
    "stats.inbound_messages": "Entrantes",
    "stats.outbound_messages": "Salientes",
    "stats.voicemails": "Buzones de voz",
    "stats.failed_messages": "Fallidos",
    "stats.pending_messages": "Pendientes",
    "refresh.pull": "Tira para actualizar",
    "refresh.release": "Suelta para actualizar",
    "refresh.refreshing": "Actualizando...",
    "refresh.updated": "Actualizado.",
    "selection.actions": "Acciones de selección",
    "selection.count": "{count} seleccionados",
    "selection.none": "Selecciona al menos un hilo.",
    "selection.updated": "{count} actualizados.",
    "conversation.new": "Nueva conversación",
    "conversation.back": "Volver a conversaciones",
    "conversation.actions": "Acciones de conversación",
    "conversation.read": "Leído",
    "conversation.unread": "No leído",
    "conversation.mark_read": "Marcar como leído",
    "conversation.mark_unread": "Marcar como no leído",
    "conversation.hide": "Ocultar",
    "conversation.unhide": "Mostrar",
    "conversation.unknown": "Desconocido",
    "conversation.you": "Tú: ",
    "conversation.draft": "Borrador: ",
    "conversation.failed": "Falló: {detail}",
    "conversation.could_not_deliver": "No se pudo entregar",
    "conversation.loading_more": "Cargando más...",
    "conversation.first_imported": "Primer hilo importado alcanzado",
    "conversation.searching": "Buscando",
    "conversation.no_results": "Sin resultados",
    "conversation.archived": "Archivado en Ocultos.",
    "conversation.unarchived": "Movido a Entrada.",
    "conversation.marked_read": "Marcado como leído.",
    "conversation.marked_unread": "Marcado como no leído.",
    "conversation.newer_message_unread": "Llegó un mensaje nuevo. Revísalo antes de marcar esta conversación como leída.",
    "conversation.existing_group": "Grupo existente abierto.",
    "thread.conversation": "Conversación",
    "thread.select": "Selecciona un hilo",
    "thread.new": "Nuevo",
    "thread.group": "MMS grupal",
    "thread.direct": "Directo",
    "panel.label": "Panel",
    "panel.expand_label": "Panel ‹",
    "panel.collapse_label": "Panel ›",
    "panel.show": "Mostrar identidades y contactos",
    "panel.hide": "Ocultar identidades y contactos",
    "panel.close": "Cerrar panel",
    "contact.name": "Nombre",
    "contact.rename": "Renombrar",
    "contact.name_placeholder": "Nombre del contacto",
    "contact.enter_name": "Escribe un nombre de contacto.",
    "contact.saved_synced": "Guardado en contactos.",
    "contact.saved_local": "Guardado localmente. Configura sincronización de contactos para publicarlo.",
    "group.name": "Nombrar grupo",
    "group.rename": "Renombrar grupo",
    "group.members": "Miembros:",
    "group.members_title": "Miembros del grupo",
    "group.members_open": "Ver todos los miembros del grupo",
    "group.members_count": "{count} miembros",
    "group.more_members": "{count} miembros más",
    "group.unnamed_member": "Miembro sin nombre",
    "group.you": "Tú",
    "group.rename_member": "Nombrar o renombrar a {name}",
    "group.member_color": "Color de {name}",
    "group.color_saved": "Color del miembro guardado.",
    "group.close": "Cerrar",
    "group.branch_note": "Los cambios de miembros crean una conversación grupal separada. La conversación original y sus mensajes no cambian.",
    "group.add_member": "Agregar un miembro",
    "group.add": "Agregar",
    "group.remove_member": "Eliminar a {name}",
    "group.cannot_remove_self": "No puedes eliminar tu propio número.",
    "group.minimum_members": "Una conversación necesita al menos otro miembro.",
    "group.member_is_sender": "El número remitente no puede ser también miembro del grupo.",
    "group.no_changes": "Primero agrega o elimina un miembro.",
    "group.create_branch": "Iniciar grupo nuevo",
    "group.create_direct_branch": "Iniciar conversación nueva",
    "group.branch_created": "Se inició un grupo nuevo. La conversación original no cambió.",
    "group.direct_branch_created": "Se inició una conversación nueva. El grupo original no cambió.",
    "group.branch_created_name_warning": "Se inició un grupo nuevo, pero no se pudo copiar su nombre: {detail}",
    "group.existing_membership": "Se abrió la conversación existente con estos miembros.",
    "group.branched_from": "Derivada de",
    "group.open_original": "Abrir conversación original: {title}",
    "group.name_placeholder": "Nombre del grupo",
    "group.enter_name": "Escribe un nombre para el grupo.",
    "group.saved": "Nombre del grupo guardado.",
    "group.cleared": "Nombre del grupo eliminado.",
    "recipient.add": "Agregar destinatario",
    "recipient.needs_phone": "El destinatario necesita un número de teléfono.",
    "recipient.add_one": "Agrega un destinatario.",
    "recipient.text_number": "Nuevo mensaje a {number}",
    "messages.aria": "Mensajes",
    "messages.empty": "Aún no hay mensajes.",
    "messages.load_older": "Cargar anteriores ({count})",
    "messages.loading": "Cargando mensajes",
    "messages.new": "Mensajes nuevos",
    "messages.new_count": "Mensajes nuevos ({count})",
    "message.reaction_preview": "{icon}",
    "message.reaction_badge": "{name} reaccionó",
    "message.reaction_badge_count": "{name} +{count} reaccionaron",
    "message.react": "Reaccionar",
    "message.react_like": "Me gusta",
    "message.react_love": "Me encanta",
    "message.react_laugh": "Risa",
    "message.react_emphasize": "Énfasis",
    "message.react_question": "Pregunta",
    "message.react_dislike": "No me gusta",
    "message.react_requires_text": "Puedes reaccionar a mensajes de texto.",
    "message.react_failed": "No se pudo enviar la reacción.",
    "message.send_failed": "Envío fallido",
    "message.retry": "Reintentar",
    "message.retrying": "Reintentando…",
    "message.retried": "Mensaje enviado de nuevo.",
    "message.retry_media_unavailable": "Este mensaje tiene archivos que no se pueden volver a enviar.",
    "message.delivery_unconfirmed": "Entrega sin confirmar",
    "message.voicemail": "Buzón de voz",
    "message.fax": "Fax",
    "message.edited": "Editado",
    "message.edited_at": "Editado {time}",
    "message.previous_versions": "Versiones anteriores",
    "message.edit_history": "Historial de cambios del mensaje",
    "message.current_version": "Versión actual",
    "message.original_version": "Original",
    "message.version_number": "Versión {number}",
    "message.changes_from_previous": "Cambios respecto a la versión anterior",
    "message.added": "Añadido",
    "message.removed": "Eliminado",
    "composer.from": "De",
    "composer.message": "Mensaje",
    "composer.media_urls": "URLs de media",
    "composer.upload": "Subir media",
    "composer.send": "Enviar",
    "composer.requires_content": "Se requiere texto o adjunto.",
    "shared_draft.title": "Borrador compartido",
    "shared_draft.use": "Usar borrador",
    "shared_draft.discard": "Descartar",
    "shared_draft.discard_title": "Descartar este borrador compartido para todos",
    "shared_draft.notice": "Visible para todos los que pueden ver este hilo. Se conserva hasta que se descarte, incluso después de enviar.",
    "shared_draft.composer_busy": "Borra tu mensaje y los archivos adjuntos para usar este borrador.",
    "shared_draft.discarded": "Borrador compartido descartado.",
    "schedule.title": "Programar envío",
    "schedule.send_at": "Enviar a las",
    "schedule.queue": "Encolar",
    "schedule.queued": "Mensaje encolado.",
    "schedule.queued_for": "En cola para {time}",
    "schedule.cancel": "Cancelar",
    "schedule.cancelled": "Mensaje programado cancelado.",
    "schedule.send_now": "Enviar ahora",
    "schedule.sent_now": "Mensaje encolado enviado.",
    "schedule.send_now_failed": "Falló el envío encolado.",
    "schedule.choose_time": "Elige una hora de envío.",
    "schedule.future_time": "Elige una hora futura.",
    "fax.title": "Enviar fax",
    "fax.to": "Para",
    "fax.document": "Documento",
    "fax.choose_document": "Elegir PDF o imagen",
    "fax.no_document": "Elige un documento de fax.",
    "fax.no_recipient": "Escribe un destinatario de fax.",
    "fax.send": "Enviar fax",
    "fax.sent": "Fax encolado.",
    "fax.long_press": "Mantén pulsado para enviar fax",
    "upload.default": "Subida",
    "upload.uploading": "Subiendo",
    "upload.progress": "{percent}%",
    "upload.one": "Media subida.",
    "upload.many": "{count} archivos subidos.",
    "attachment.image": "Imagen",
    "attachment.file": "Adjunto",
    "attachment.pdf": "PDF",
    "attachment.processing": "Procesando adjunto…",
    "attachment.unavailable": "Adjunto no disponible",
    "tabs.numbers": "Números",
    "tabs.contacts": "Contactos",
    "identities.heading": "Identidades de envío",
    "identities.add": "Añadir número",
    "identities.add_submit": "Añadir número",
    "identities.phone": "Número de teléfono",
    "identities.provider": "Proveedor",
    "identities.label_optional": "Etiqueta opcional",
    "identities.added": "Número añadido.",
    "identities.settings_help": "Añade números de envío aquí o desde la barra lateral Números. Los números de .env siguen disponibles.",
    "identities.label": "Etiqueta de identidad",
    "identities.color": "Color de identidad",
    "identities.autoreply": "Respuesta de ausencia",
    "identities.autoreply_enabled": "Activar",
    "identities.autoreply_message": "Mensaje automático",
    "identities.autoreply_placeholder": "Gracias por escribir. Estoy ausente ahora y responderé cuando pueda.",
    "identities.autoreply_cooldown": "Horas de espera",
    "identities.autoreply_on": "Activa",
    "identities.autoreply_off": "Inactiva",
    "identities.default_from": "De predeterminado",
    "identities.discard_confirm": "¿Descartar los cambios no guardados del número?",
    "voice.heading": "Llamadas",
    "voice.forwarding": "Reenvío de llamadas",
    "voice.forward_calls": "Reenviar llamadas entrantes",
    "voice.forward_to": "Reenviar a",
    "voice.forward_timeout": "Segundos de timbre",
    "voice.voicemail": "Grabar buzón de voz",
    "voice.voicemail_heading": "Buzón de voz",
    "voice.greeting": "Saludo del buzón",
    "voice.greeting_recording": "Grabación del saludo",
    "voice.upload_greeting": "Subir grabación",
    "voice.greeting_uploaded": "Grabación del saludo subida.",
    "contacts.sync": "Sincronizar",
    "contacts.phone_sync": "Teléfono",
    "contacts.find": "Buscar contacto",
    "contacts.add": "Agregar",
    "contacts.synced": "{count} contactos sincronizados.",
    "contacts.phone_unavailable": "Los contactos del teléfono están disponibles en la app de Android.",
    "contacts.phone_permission_denied": "Permite el acceso a contactos para importar los contactos del teléfono.",
    "lightbox.preview": "Vista de imagen",
    "lightbox.close": "Cerrar vista de imagen",
    "lightbox.previous": "Imagen anterior",
    "lightbox.next": "Imagen siguiente",
    "status.delivery_failed": "Falló",
    "status.delivery_unconfirmed": "Sin confirmar",
    "status.queued": "En cola",
    "status.scheduled": "Programado",
    "status.sending": "Enviando",
    "status.sent": "Enviado",
    "status.delivered": "Entregado",
    "status.received": "Recibido",
    "status.imported": "Importado",
  },
  fr: {
    "app.title": "Switchboard",
    "settings.title": "Réglages",
    "notifications.phone_settings": "Commandes des notifications du téléphone",
    "settings.description": "Les changements sont enregistrés dans la base de données locale de Switchboard. Les valeurs .env servent de valeurs d'installation par défaut.",
    "settings.close": "Fermer les réglages",
    "settings.empty": "Aucun réglage disponible.",
    "settings.saved": "Réglages enregistrés.",
    "settings.download_database": "Télécharger DB",
    "settings.sign_out": "Se déconnecter",
    "setup.launch": "Guide de configuration",
    "setup.title": "Configurer Switchboard",
    "setup.description": "Connectez un fournisseur, ajoutez un numéro d’envoi et choisissez des apps facultatives.",
    "setup.close": "Fermer le guide de configuration",
    "setup.progress": "Progression de la configuration",
    "setup.step_count": "Étape {current} sur {total}",
    "setup.step_provider": "Fournisseur",
    "setup.step_credentials": "Identifiants",
    "setup.step_sender": "Expéditeur",
    "setup.step_apps": "Apps",
    "setup.step_review": "Vérification",
    "setup.required": "Obligatoire",
    "setup.required_incoming": "Obligatoire pour la réception",
    "setup.optional": "Facultatif",
    "setup.provider_title": "Choisissez votre fournisseur de messagerie",
    "setup.provider_lead": "Switchboard envoie via Telnyx ou Twilio. Vous pourrez ajouter l’autre fournisseur plus tard dans Réglages.",
    "setup.provider_card": "Fournisseur de messagerie",
    "setup.telnyx_help": "Utilisez une clé API Telnyx pour l’envoi et une clé publique pour vérifier les webhooks entrants.",
    "setup.twilio_help": "Utilisez le SID du compte et le jeton d’authentification Twilio pour la messagerie et les webhooks signés.",
    "setup.credentials_title": "Ajouter les identifiants du fournisseur",
    "setup.credentials_lead": "Les secrets fournis par .env ou Réglages restent en place si leurs champs sont laissés vides.",
    "setup.credentials_card": "Identifiants du fournisseur",
    "setup.telnyx_api_key": "Clé API Telnyx",
    "setup.telnyx_public_key": "Clé publique Telnyx",
    "setup.twilio_account_sid": "SID du compte Twilio",
    "setup.twilio_auth_token": "Jeton d’authentification Twilio",
    "setup.secret_configured": "Déjà configuré — laissez vide pour le conserver",
    "setup.test_title": "Tester la connexion",
    "setup.test_help": "Effectue une requête en lecture seule. Aucun message n’est envoyé et aucune donnée n’est modifiée.",
    "setup.test": "Tester la connexion",
    "setup.testing": "Test en cours…",
    "setup.test_not_run": "Pas encore testée",
    "setup.sender_title": "Ajouter un numéro d’envoi",
    "setup.sender_lead": "Choisissez le numéro auquel les gens écriront et copiez le webhook entrant dans le tableau de bord du fournisseur.",
    "setup.sender_card": "Numéro d’envoi",
    "setup.sender_existing": "{count} numéro(s) d’envoi actif(s) sont déjà configurés.",
    "setup.sender_none": "Aucun numéro d’envoi actif n’est encore configuré.",
    "setup.sender_phone": "Numéro de téléphone",
    "setup.sender_label": "Libellé affiché",
    "setup.sender_provider": "Fournisseur",
    "setup.add_number": "Ajouter le numéro",
    "setup.webhook_title": "Webhook entrant",
    "setup.webhook_url": "URL du webhook",
    "setup.webhook_help": "Configurez cette URL HTTPS exacte chez votre fournisseur. Les MMS de groupe Twilio nécessitent aussi un récepteur Event Streams.",
    "setup.copy": "Copier",
    "setup.apps_title": "Choisir les apps facultatives",
    "setup.apps_lead": "Les contacts, notifications et transcriptions peuvent être activés maintenant ou plus tard.",
    "setup.contacts_title": "Contacts",
    "setup.contacts_help": "Synchronisez les noms depuis Fastmail ou Google, ou gardez les contacts locaux.",
    "setup.contacts_provider": "Fournisseur de contacts",
    "setup.contacts_none": "Aucun",
    "setup.fastmail_token": "Jeton API Fastmail",
    "setup.google_client_id": "ID client Google",
    "setup.google_client_secret": "Secret client Google",
    "setup.google_refresh_token": "Jeton d’actualisation Google",
    "setup.contacts_autosync": "Synchroniser automatiquement les contacts",
    "setup.ntfy_title": "Notifications ntfy",
    "setup.ntfy_help": "Envoyez les nouveaux messages vers l’URL d’un sujet ntfy.",
    "setup.ntfy_enable": "Activer ntfy",
    "setup.ntfy_endpoint": "Point de terminaison ntfy",
    "setup.revai_title": "Transcription Rev.ai",
    "setup.revai_help": "Transcrivez les enregistrements de messagerie vocale terminés avec Rev.ai.",
    "setup.revai_enable": "Activer Rev.ai",
    "setup.revai_token": "Jeton d’accès Rev.ai",
    "setup.revai_api_base": "Base API Rev.ai",
    "setup.review_title": "Vérifier votre configuration",
    "setup.review_lead": "Les éléments obligatoires doivent être prêts. La réception et les apps facultatives peuvent être terminées plus tard.",
    "setup.review_provider": "Fournisseur de messagerie",
    "setup.review_credentials": "Identifiants du fournisseur",
    "setup.review_sender": "Numéro d’envoi",
    "setup.review_webhook": "Webhook entrant",
    "setup.review_apps": "Apps facultatives",
    "setup.ready": "Prêt",
    "setup.needs_attention": "Attention requise",
    "setup.manual_step": "Étape manuelle",
    "setup.saved_not_tested": "Enregistré, non testé",
    "setup.incoming_manual": "Identifiant de signature configuré. Confirmez que l’URL est installée chez le fournisseur.",
    "setup.incoming_missing": "Ajoutez l’identifiant de signature entrant, puis configurez l’URL chez le fournisseur.",
    "setup.no_optional_apps": "Aucune app facultative activée",
    "setup.finish_note": "Vous pourrez relancer ce guide depuis Réglages à tout moment.",
    "setup.back": "Retour",
    "setup.next": "Suivant",
    "setup.skip": "Ignorer la configuration",
    "setup.finish": "Terminer la configuration",
    "setup.dismissed": "Configuration ignorée. Vous pouvez la rouvrir depuis Réglages.",
    "setup.completed": "La configuration de Switchboard est terminée.",
    "setup.provider_required": "Choisissez un fournisseur de messagerie.",
    "setup.credentials_required": "Ajoutez les identifiants obligatoires ou configurez-les dans .env.",
    "setup.sender_required": "Ajoutez au moins un numéro d’envoi actif.",
    "setup.app_credentials_required": "Complétez les champs obligatoires des apps activées.",
    "setup.number_added": "Numéro d’envoi ajouté.",
    "security.title": "Sécurité",
    "security.account": "Compte",
    "security.account_help": "Modifiez le nom de connexion ou définissez un nouveau mot de passe.",
    "security.username": "Nom d'utilisateur",
    "security.new_password": "Nouveau mot de passe",
    "security.confirm_password": "Confirmer le mot de passe",
    "security.save_account": "Enregistrer le compte",
    "security.account_saved": "Compte mis à jour.",
    "security.2fa": "Authentification à deux facteurs",
    "security.2fa_enabled": "Active",
    "security.2fa_disabled": "Inactive",
    "security.2fa_env": "Configurée dans .env",
    "security.current_password": "Mot de passe actuel",
    "security.current_password_placeholder": "Mot de passe actuel",
    "security.auth_code": "Code ou code de secours",
    "security.auth_code_placeholder": "123456 ou code de secours",
    "security.start_setup": "Ajouter 2FA",
    "security.verify_enable": "Vérifier et activer",
    "security.regenerate_backup": "Nouveaux codes",
    "security.disable": "Désactiver 2FA",
    "security.setup_secret": "Secret d'authentification",
    "security.setup_uri": "URI d'authentification",
    "security.scan_qr": "Scannez ce code QR",
    "security.manual_secret": "Code de configuration manuel",
    "security.backup_codes": "Codes de secours",
    "security.backup_codes_note": "Enregistrez-les maintenant. Ils ne seront plus affichés.",
    "security.setup_help": "Entrez ce secret dans votre app d'authentification, puis saisissez le code actuel.",
    "security.unavailable": "Configurez la connexion avant d'activer 2FA.",
    "security.enabled": "L'authentification à deux facteurs est active.",
    "security.disabled": "L'authentification à deux facteurs est inactive.",
    "security.env_note": "Ceci est contrôlé par .env et ne peut pas être désactivé dans Réglages.",
    "security.enabled_toast": "2FA activée.",
    "security.disabled_toast": "2FA désactivée.",
    "security.backup_regenerated": "Codes de secours régénérés.",
    "security.disable_confirm": "Désactiver l'authentification à deux facteurs ?",
    "security.copy": "Copier",
    "security.copied": "Copié.",
    "common.save": "Enregistrer",
    "common.cancel": "Annuler",
    "common.remove": "Supprimer",
    "common.saved": "Enregistré.",
    "source.not_set": "Non défini",
    "source.saved": "Enregistré",
    "source.env": ".env",
    "source.default": "Défaut",
    "theme.light": "Utiliser le mode clair",
    "theme.dark": "Utiliser le mode sombre",
    "theme.switchboard_name": "Switchboard",
    "theme.console_name": "Console",
    "theme.midnight_name": "Midnight Commander",
    "theme.papyrus_name": "Papyrus",
    "theme.unicorn_name": "Unicorn",
    "search.placeholder": "Rechercher",
    "search.clear": "Effacer la recherche",
    "category.aria": "Catégorie de fils",
    "category.inbox": "Boîte",
    "category.drafts": "Brouillons",
    "conversation.no_drafts": "Aucun brouillon non envoyé.",
    "category.unread": "Non lus",
    "category.hidden": "Masqués",
    "category.hidden_count": "Masqués ({count})",
    "category.unread_count": "Non lus ({count})",
    "stats.threads": "Fils",
    "stats.texts": "Messages",
    "stats.media": "Médias",
    "stats.people": "Personnes",
    "stats.title": "Stats",
    "stats.description": "Totaux des messages et conversations.",
    "stats.close": "Fermer les stats",
    "stats.loading": "Chargement des stats...",
    "stats.empty": "Aucune donnée pour cette période.",
    "stats.period": "Période",
    "stats.period_all": "Tout le temps",
    "stats.period_today": "Aujourd'hui",
    "stats.period_7d": "7 derniers jours",
    "stats.period_last_week": "Semaine dernière",
    "stats.period_30d": "30 derniers jours",
    "stats.period_this_month": "Ce mois-ci",
    "stats.period_last_month": "Mois dernier",
    "stats.period_ytd": "Cette année à ce jour",
    "stats.period_last_year": "Année dernière",
    "stats.totals": "Totaux",
    "stats.by_status": "Par statut",
    "stats.by_source": "Par source",
    "stats.by_type": "Par type",
    "stats.by_direction": "Par direction",
    "stats.recent": "Jours récents",
    "stats.timeline": "Activité",
    "stats.timeline_by": "{metric} par {bucket}",
    "stats.bucket_hour": "heure",
    "stats.bucket_day": "jour",
    "stats.bucket_month": "mois",
    "stats.inbox_conversations": "Boîte",
    "stats.hidden_conversations": "Masqués",
    "stats.unread_conversations": "Non lus",
    "stats.inbound_messages": "Entrants",
    "stats.outbound_messages": "Sortants",
    "stats.voicemails": "Messages vocaux",
    "stats.failed_messages": "Échecs",
    "stats.pending_messages": "En attente",
    "refresh.pull": "Tirez pour actualiser",
    "refresh.release": "Relâchez pour actualiser",
    "refresh.refreshing": "Actualisation...",
    "refresh.updated": "Actualisé.",
    "selection.actions": "Actions de sélection",
    "selection.count": "{count} sélectionnés",
    "selection.none": "Sélectionnez au moins un fil.",
    "selection.updated": "{count} mis à jour.",
    "conversation.new": "Nouvelle conversation",
    "conversation.back": "Retour aux conversations",
    "conversation.actions": "Actions de conversation",
    "conversation.read": "Lu",
    "conversation.unread": "Non lu",
    "conversation.mark_read": "Marquer comme lu",
    "conversation.mark_unread": "Marquer comme non lu",
    "conversation.hide": "Masquer",
    "conversation.unhide": "Afficher",
    "conversation.unknown": "Inconnu",
    "conversation.you": "Vous : ",
    "conversation.draft": "Brouillon : ",
    "conversation.failed": "Échec : {detail}",
    "conversation.could_not_deliver": "Impossible de livrer",
    "conversation.loading_more": "Chargement...",
    "conversation.first_imported": "Premier fil importé atteint",
    "conversation.searching": "Recherche",
    "conversation.no_results": "Aucun résultat",
    "conversation.archived": "Archivé dans Masqués.",
    "conversation.unarchived": "Déplacé vers la boîte.",
    "conversation.marked_read": "Marqué comme lu.",
    "conversation.marked_unread": "Marqué comme non lu.",
    "conversation.newer_message_unread": "Un nouveau message est arrivé. Consultez-le avant de marquer ce fil comme lu.",
    "conversation.existing_group": "Groupe existant ouvert.",
    "thread.conversation": "Conversation",
    "thread.select": "Sélectionnez un fil",
    "thread.new": "Nouveau",
    "thread.group": "MMS de groupe",
    "thread.direct": "Direct",
    "panel.label": "Panneau",
    "panel.expand_label": "Panneau ‹",
    "panel.collapse_label": "Panneau ›",
    "panel.show": "Afficher les identités et contacts",
    "panel.hide": "Masquer les identités et contacts",
    "panel.close": "Fermer le panneau",
    "contact.name": "Nom",
    "contact.rename": "Renommer",
    "contact.name_placeholder": "Nom du contact",
    "contact.enter_name": "Entrez un nom de contact.",
    "contact.saved_synced": "Enregistré dans les contacts.",
    "contact.saved_local": "Enregistré localement. Configurez la synchronisation pour publier les changements.",
    "group.name": "Nommer le groupe",
    "group.rename": "Renommer le groupe",
    "group.members": "Membres :",
    "group.members_title": "Membres du groupe",
    "group.members_open": "Voir tous les membres du groupe",
    "group.members_count": "{count} membres",
    "group.more_members": "{count} membres de plus",
    "group.unnamed_member": "Membre sans nom",
    "group.you": "Vous",
    "group.rename_member": "Nommer ou renommer {name}",
    "group.member_color": "Couleur de {name}",
    "group.color_saved": "Couleur du membre enregistrée.",
    "group.close": "Fermer",
    "group.branch_note": "Les changements de membres créent une conversation de groupe distincte. La conversation et les messages d’origine restent inchangés.",
    "group.add_member": "Ajouter un membre",
    "group.add": "Ajouter",
    "group.remove_member": "Retirer {name}",
    "group.cannot_remove_self": "Vous ne pouvez pas retirer votre propre numéro.",
    "group.minimum_members": "Une conversation doit compter au moins un autre membre.",
    "group.member_is_sender": "Le numéro d’envoi ne peut pas aussi être membre du groupe.",
    "group.no_changes": "Ajoutez ou retirez d’abord un membre.",
    "group.create_branch": "Créer un nouveau groupe",
    "group.create_direct_branch": "Créer une nouvelle conversation",
    "group.branch_created": "Nouveau groupe créé. La conversation d’origine n’a pas été modifiée.",
    "group.direct_branch_created": "Nouvelle conversation créée. Le groupe d’origine n’a pas été modifié.",
    "group.branch_created_name_warning": "Nouveau groupe créé, mais son nom n’a pas pu être copié : {detail}",
    "group.existing_membership": "La conversation existante avec ces membres a été ouverte.",
    "group.branched_from": "Créée à partir de",
    "group.open_original": "Ouvrir la conversation d’origine : {title}",
    "group.name_placeholder": "Nom du groupe",
    "group.enter_name": "Saisissez un nom de groupe.",
    "group.saved": "Nom du groupe enregistré.",
    "group.cleared": "Nom du groupe supprimé.",
    "recipient.add": "Ajouter un destinataire",
    "recipient.needs_phone": "Le destinataire doit avoir un numéro de téléphone.",
    "recipient.add_one": "Ajoutez un destinataire.",
    "recipient.text_number": "Nouveau message à {number}",
    "messages.aria": "Messages",
    "messages.empty": "Aucun message pour le moment.",
    "messages.load_older": "Charger les anciens ({count})",
    "messages.loading": "Chargement des messages",
    "messages.new": "Nouveaux messages",
    "messages.new_count": "Nouveaux messages ({count})",
    "message.reaction_preview": "{icon}",
    "message.reaction_badge": "{name} a réagi",
    "message.reaction_badge_count": "{name} +{count} ont réagi",
    "message.react": "Réagir",
    "message.react_like": "J'aime",
    "message.react_love": "J'adore",
    "message.react_laugh": "Rire",
    "message.react_emphasize": "Souligner",
    "message.react_question": "Question",
    "message.react_dislike": "Je n'aime pas",
    "message.react_requires_text": "Vous pouvez réagir aux messages texte.",
    "message.react_failed": "Impossible d'envoyer la réaction.",
    "message.send_failed": "Envoi échoué",
    "message.retry": "Réessayer",
    "message.retrying": "Nouvel essai…",
    "message.retried": "Message renvoyé.",
    "message.retry_media_unavailable": "Ce message contient des médias qui ne peuvent pas être renvoyés.",
    "message.delivery_unconfirmed": "Livraison non confirmée",
    "message.voicemail": "Messagerie vocale",
    "message.fax": "Fax",
    "message.edited": "Modifié",
    "message.edited_at": "Modifié {time}",
    "message.previous_versions": "Versions précédentes",
    "message.edit_history": "Historique des modifications du message",
    "message.current_version": "Version actuelle",
    "message.original_version": "Original",
    "message.version_number": "Version {number}",
    "message.changes_from_previous": "Modifications depuis la version précédente",
    "message.added": "Ajouté",
    "message.removed": "Supprimé",
    "composer.from": "De",
    "composer.message": "Message",
    "composer.media_urls": "URL de médias",
    "composer.upload": "Téléverser un média",
    "composer.send": "Envoyer",
    "composer.requires_content": "Un message ou une pièce jointe est requis.",
    "shared_draft.title": "Brouillon partagé",
    "shared_draft.use": "Utiliser le brouillon",
    "shared_draft.discard": "Supprimer",
    "shared_draft.discard_title": "Supprimer ce brouillon partagé pour tout le monde",
    "shared_draft.notice": "Visible par toute personne ayant accès à ce fil. Conservé jusqu’à sa suppression, même après l’envoi.",
    "shared_draft.composer_busy": "Effacez votre message et les pièces jointes pour utiliser ce brouillon.",
    "shared_draft.discarded": "Brouillon partagé supprimé.",
    "schedule.title": "Programmer l'envoi",
    "schedule.send_at": "Envoyer à",
    "schedule.queue": "Mettre en file",
    "schedule.queued": "Message mis en file.",
    "schedule.queued_for": "En file pour {time}",
    "schedule.cancel": "Annuler",
    "schedule.cancelled": "Message programmé annulé.",
    "schedule.send_now": "Envoyer maintenant",
    "schedule.sent_now": "Message en file envoyé.",
    "schedule.send_now_failed": "Échec de l'envoi en file.",
    "schedule.choose_time": "Choisissez une heure d'envoi.",
    "schedule.future_time": "Choisissez une heure future.",
    "fax.title": "Envoyer un fax",
    "fax.to": "À",
    "fax.document": "Document",
    "fax.choose_document": "Choisir un PDF ou une image",
    "fax.no_document": "Choisissez un document de fax.",
    "fax.no_recipient": "Saisissez un destinataire de fax.",
    "fax.send": "Envoyer le fax",
    "fax.sent": "Fax mis en file.",
    "fax.long_press": "Appui long pour envoyer un fax",
    "upload.default": "Téléversement",
    "upload.one": "Média téléversé.",
    "upload.many": "{count} fichiers téléversés.",
    "attachment.image": "Image",
    "attachment.file": "Pièce jointe",
    "attachment.pdf": "PDF",
    "attachment.processing": "Traitement de la pièce jointe…",
    "attachment.unavailable": "Pièce jointe indisponible",
    "tabs.numbers": "Numéros",
    "tabs.contacts": "Contacts",
    "identities.heading": "Identités d'envoi",
    "identities.add": "Ajouter un numéro",
    "identities.add_submit": "Ajouter un numéro",
    "identities.phone": "Numéro de téléphone",
    "identities.provider": "Fournisseur",
    "identities.label_optional": "Libellé facultatif",
    "identities.added": "Numéro ajouté.",
    "identities.settings_help": "Ajoutez des numéros d’envoi ici ou dans la barre latérale Numéros. Les numéros .env restent disponibles.",
    "identities.label": "Libellé d'identité",
    "identities.color": "Couleur d'identité",
    "identities.autoreply": "Réponse d'absence",
    "identities.autoreply_enabled": "Activer",
    "identities.autoreply_message": "Message automatique",
    "identities.autoreply_placeholder": "Merci pour votre message. Je suis absent et répondrai dès que possible.",
    "identities.autoreply_cooldown": "Heures d'attente",
    "identities.autoreply_on": "Active",
    "identities.autoreply_off": "Inactive",
    "identities.default_from": "Expéditeur par défaut",
    "identities.discard_confirm": "Ignorer les modifications non enregistrées du numéro ?",
    "voice.heading": "Appels",
    "voice.forwarding": "Transfert d'appel",
    "voice.forward_calls": "Transférer les appels entrants",
    "voice.forward_to": "Transférer vers",
    "voice.forward_timeout": "Secondes de sonnerie",
    "voice.voicemail": "Enregistrer un message vocal",
    "voice.voicemail_heading": "Messagerie vocale",
    "voice.greeting": "Annonce du répondeur",
    "voice.greeting_recording": "Enregistrement de l'annonce",
    "voice.upload_greeting": "Téléverser l'enregistrement",
    "voice.greeting_uploaded": "Enregistrement de l'annonce téléversé.",
    "contacts.sync": "Synchroniser",
    "contacts.phone_sync": "Téléphone",
    "contacts.find": "Trouver un contact",
    "contacts.add": "Ajouter",
    "contacts.synced": "{count} contacts synchronisés.",
    "contacts.phone_unavailable": "Les contacts du téléphone sont disponibles dans l'app Android.",
    "contacts.phone_permission_denied": "Autorisez l'accès aux contacts pour importer les contacts du téléphone.",
    "lightbox.preview": "Aperçu de l'image",
    "lightbox.close": "Fermer l'aperçu",
    "lightbox.previous": "Image précédente",
    "lightbox.next": "Image suivante",
    "status.delivery_failed": "Échec",
    "status.delivery_unconfirmed": "Non confirmé",
    "status.queued": "En attente",
    "status.scheduled": "Programmé",
    "status.sending": "Envoi",
    "status.sent": "Envoyé",
    "status.delivered": "Livré",
    "status.received": "Reçu",
    "status.imported": "Importé",
  },
};

function t(key, replacements = {}) {
  const messages = I18N[state.language] || I18N.en;
  const fallback = I18N.en[key] || key;
  return String(messages[key] || fallback).replace(/\{(\w+)\}/g, (_match, name) =>
    Object.prototype.hasOwnProperty.call(replacements, name) ? replacements[name] : `{${name}}`,
  );
}

function localizedStatusLabel(status, fallback = "") {
  if (!status) return fallback || "";
  const key = `status.${String(status).toLowerCase()}`;
  return I18N.en[key] ? t(key) : fallback;
}

function updateDetailsControls() {
  const overlayMode = isDetailsOverlayLayout();
  const overlayOpen = document.body.classList.contains("details-overlay-open");
  const collapsed = document.body.classList.contains("details-collapsed");
  const visible = overlayMode ? overlayOpen : !collapsed;
  els.toggleDetailsButton.textContent = visible ? t("panel.collapse_label") : t("panel.expand_label");
  els.toggleDetailsButton.setAttribute("aria-pressed", visible ? "true" : "false");
  els.toggleDetailsButton.setAttribute("aria-label", visible ? t("panel.hide") : t("panel.show"));
  els.toggleDetailsButton.title = visible ? t("panel.hide") : t("panel.show");
  if (els.mobilePanelButton) {
    els.mobilePanelButton.setAttribute("aria-pressed", visible ? "true" : "false");
    els.mobilePanelButton.setAttribute("aria-label", visible ? t("panel.hide") : t("panel.show"));
    els.mobilePanelButton.title = visible ? t("panel.hide") : t("panel.show");
  }
  if (els.mobileDetailCloseButton) {
    els.mobileDetailCloseButton.title = t("panel.close");
    els.mobileDetailCloseButton.setAttribute("aria-label", t("panel.close"));
  }
}

function setDetailsCollapsed(collapsed) {
  document.body.classList.toggle("details-collapsed", collapsed);
  localStorage.setItem("detailsCollapsedDefaultHidden", collapsed ? "1" : "0");
  updateDetailsControls();
  applyColumnWidths();
}

function themeFamilyOption(family) {
  return THEME_FAMILIES.find((option) => option.id === family) || THEME_FAMILIES[0];
}

function normalizeThemeFamily(family) {
  const raw = String(family || "").trim().toLowerCase();
  if (raw === "light" || raw === "dark") return "switchboard";
  if (raw === "girly") return "unicorn";
  return themeFamilyOption(raw).id;
}

function normalizeThemeMode(mode) {
  return String(mode || "").trim().toLowerCase() === "dark" ? "dark" : "light";
}

function parseThemeChoice(theme) {
  const raw = String(theme || "").trim().toLowerCase();
  if (raw.includes("-")) {
    const [family, mode] = raw.split("-", 2);
    return { family: normalizeThemeFamily(family), mode: normalizeThemeMode(mode) };
  }
  if (raw === "light" || raw === "dark") {
    return { family: "switchboard", mode: raw };
  }
  if (["console", "midnight", "papyrus", "unicorn", "girly"].includes(raw)) {
    return { family: normalizeThemeFamily(raw), mode: null };
  }
  return { family: "switchboard", mode: null };
}

function currentThemeFamily() {
  return normalizeThemeFamily(
    document.documentElement.dataset.themeFamily ||
      localStorage.getItem(THEME_FAMILY_KEY) ||
      parseThemeChoice(localStorage.getItem(LEGACY_THEME_KEY)).family,
  );
}

function currentThemeMode() {
  const fromDataset = document.documentElement.dataset.themeMode;
  const fromStorage = localStorage.getItem(THEME_MODE_KEY);
  const fromLegacy = parseThemeChoice(localStorage.getItem(LEGACY_THEME_KEY)).mode;
  return normalizeThemeMode(fromDataset || fromStorage || fromLegacy || "light");
}

function themeDatasetValue(family, mode) {
  return family === "switchboard" ? mode : `${family}-${mode}`;
}

function applyTheme(theme, { mode = null, persist = true, persistFamily = persist, persistMode = persist } = {}) {
  const parsed = parseThemeChoice(theme);
  const family = normalizeThemeFamily(parsed.family);
  const nextMode = normalizeThemeMode(mode || parsed.mode || currentThemeMode());
  const familyOption = themeFamilyOption(family);
  const modeOption = familyOption[nextMode];
  document.documentElement.dataset.themeFamily = family;
  document.documentElement.dataset.themeMode = nextMode;
  document.documentElement.dataset.theme = themeDatasetValue(family, nextMode);
  if (els.themeColor) {
    els.themeColor.content = modeOption.metaColor;
  }
  try {
    window.SwitchboardAndroid?.setTheme?.(modeOption.nativeTheme);
  } catch (_error) {
    // Native theme sync is optional outside the Android wrapper.
  }
  if (els.themeToggle) {
    els.themeToggle.textContent = nextMode === "dark" ? "☀" : "☾";
    els.themeToggle.title = nextMode === "dark" ? t("theme.light") : t("theme.dark");
    els.themeToggle.setAttribute("aria-label", els.themeToggle.title);
    els.themeToggle.setAttribute("aria-pressed", nextMode === "dark" ? "true" : "false");
  }
  if (persistFamily) {
    localStorage.setItem(THEME_FAMILY_KEY, family);
  }
  if (persistMode) {
    localStorage.setItem(THEME_MODE_KEY, nextMode);
  }
}

function initializeTheme() {
  applyTheme(currentThemeFamily(), { mode: currentThemeMode(), persist: false });
}

function clamp(value, min, max) {
  const upper = Math.max(min, max);
  return Math.min(Math.max(value, min), upper);
}

function isDesktopLayout() {
  return window.matchMedia("(min-width: 761px)").matches;
}

function isMobileLayout() {
  return !isDesktopLayout();
}

function isMobileDevice() {
  if (document.documentElement.dataset.nativeApp === "android") return true;
  if (navigator.userAgentData?.mobile === true) return true;
  if (navigator.maxTouchPoints > 0 && window.matchMedia("(pointer: coarse)").matches) return true;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(String(navigator.userAgent || ""));
}

function isDetailsOverlayLayout() {
  return window.matchMedia("(max-width: 1120px)").matches;
}

function isDetailsOverlayOpen() {
  return document.body.classList.contains("details-overlay-open");
}

function setDetailsOverlayOpen(open, { restoreFocus = false } = {}) {
  const shouldOpen = Boolean(open) && isDetailsOverlayLayout();
  document.body.classList.toggle("details-overlay-open", shouldOpen);
  if (els.detailRail) {
    if (shouldOpen) {
      els.detailRail.setAttribute("role", "dialog");
      els.detailRail.setAttribute("aria-modal", "true");
      els.detailRail.setAttribute("aria-label", t("panel.label"));
    } else {
      els.detailRail.removeAttribute("role");
      els.detailRail.removeAttribute("aria-modal");
      els.detailRail.removeAttribute("aria-label");
    }
  }
  updateDetailsControls();
  syncNativePullRefreshEnabled();
  if (shouldOpen) {
    requestAnimationFrame(() => els.mobileDetailCloseButton?.focus());
  } else if (restoreFocus) {
    (isDetailsOverlayLayout() ? els.mobilePanelButton : els.toggleDetailsButton)?.focus();
  }
}

function closeDetailsOverlay(options = {}) {
  if (!isDetailsOverlayOpen()) return false;
  setDetailsOverlayOpen(false, options);
  return true;
}

function toggleDetailsPanel() {
  if (isDetailsOverlayLayout()) {
    setDetailsOverlayOpen(!isDetailsOverlayOpen(), { restoreFocus: true });
    return;
  }
  setDetailsCollapsed(!document.body.classList.contains("details-collapsed"));
}

function syncDetailsLayout() {
  if (!isDetailsOverlayLayout() && isDetailsOverlayOpen()) {
    setDetailsOverlayOpen(false);
    scheduleStatusPoll();
    return;
  }
  updateDetailsControls();
  syncNativePullRefreshEnabled();
  scheduleStatusPoll();
}

function setMobileThreadOpen(open) {
  document.body.classList.toggle("mobile-thread-open", Boolean(open));
  requestAnimationFrame(updateComposerOffset);
  syncNativePullRefreshEnabled();
  if (conversationThreadIsVisible()) {
    scheduleStatusPoll();
  } else {
    clearStatusPoll();
  }
}

function replaceNavigationState(view = "list") {
  if (!history.replaceState) return;
  history.replaceState({ textingApp: true, view }, "", window.location.href);
}

function pushMobileThreadState(detail = {}) {
  if (isDesktopLayout() || !history.pushState) return;
  const current = history.state || {};
  const next = { textingApp: true, view: "thread", ...detail };
  const sameThread =
    current.textingApp === true &&
    current.view === "thread" &&
    current.conversationId === next.conversationId &&
    Boolean(current.draft) === Boolean(next.draft);
  if (!sameThread) {
    history.pushState(next, "", window.location.href);
  }
}

function closeMobileThread({ fromHistory = false } = {}) {
  if (isModalOpen(els.messageEditHistoryModal)) closeMessageEditHistory();
  clearStatusPoll();
  cancelPendingConversationOpen({ renderList: false, restorePoll: false });
  saveComposerDraftForCurrentRecipients();
  closeDetailsOverlay();
  setMobileThreadOpen(false);
  renderConversationsPreservingScroll();
  restoreConversationSwitchFocus(state.currentConversationId);
  if (!fromHistory && !isDesktopLayout() && history.state?.textingApp === true && history.state.view === "thread") {
    history.back();
  }
}

function handleNavigationPop(event) {
  if (isDesktopLayout()) return;
  if (els.conversationSearch?.value && clearConversationSearch()) {
    replaceNavigationState("list");
    return;
  }
  const navState = event.state || {};
  if (navState.textingApp === true && navState.view === "thread") {
    if (navState.draft) {
      startNewConversation({ updateHistory: false });
      return;
    }
    const conversationId = Number(navState.conversationId);
    if (conversationId && conversationId !== state.currentConversationId) {
      openConversation(conversationId, { updateHistory: false }).catch((error) => toast(error.message));
      return;
    }
    setMobileThreadOpen(true);
    if (conversationId) {
      scheduleStatusPoll();
      refreshForegroundData({ force: true, passive: true }).catch((error) => toast(error.message));
    }
    return;
  }
  closeMobileThread({ fromHistory: true });
}

window.textingCloseThreadForNativeBack = () => {
  if (isModalOpen(els.messageEditHistoryModal)) {
    closeMessageEditHistory({ restoreFocus: true });
    return true;
  }
  if (isSetupWizardOpen()) {
    requestSetupWizardClose().catch((error) => toast(error.message));
    return true;
  }
  if (els.conversationSearch?.value && clearConversationSearch()) {
    return true;
  }
  if (isModalOpen(els.settingsModal)) {
    closeSettings();
    return true;
  }
  if (isModalOpen(els.statsModal)) {
    closeStats();
    return true;
  }
  if (isContactNameModalOpen()) {
    closeContactNameModal({ restoreFocus: true });
    return true;
  }
  if (isModalOpen(els.groupMembersModal)) {
    closeGroupMembersModal({ restoreFocus: true });
    return true;
  }
  if (isModalOpen(els.scheduleModal)) {
    closeScheduleModal();
    return true;
  }
  if (isModalOpen(els.faxModal)) {
    closeFaxModal();
    return true;
  }
  if (state.selectedConversationIds.size) {
    clearConversationSelection();
    return true;
  }
  if (closeDetailsOverlay()) return true;
  closeMobileThread();
  return true;
};

window.textingOpenConversationFromNative = (id) => {
  const conversationId = Number(id);
  if (!conversationId) return false;
  openConversation(conversationId, { updateHistory: false }).catch((error) => toast(error.message));
  return true;
};

window.textingRefreshIfStaleFromNative = () => {
  refreshForegroundData({ force: true, passive: true }).catch((error) => toast(error.message));
  return true;
};

window.textingReceivePhoneContactsFromNative = (payload) => {
  handlePhoneContactsFromNative(payload).catch((error) => {
    setPhoneContactsSyncing(false);
    toast(error.message);
  });
  return true;
};

function updateComposerOffset() {
  if (!els.threadPane || !els.composer) return;
  const composerHeight = Math.ceil(els.composer.getBoundingClientRect().height || 0);
  const headerHeight = Math.ceil(els.threadHeader?.getBoundingClientRect().height || 0);
  const shellRect = els.appShell?.getBoundingClientRect();
  const messagesRect = els.messages?.getBoundingClientRect();
  if (composerHeight > 0) {
    els.threadPane.style.setProperty("--mobile-composer-height", `${composerHeight}px`);
    els.appShell?.style.setProperty("--thread-composer-height", `${composerHeight}px`);
  }
  if (headerHeight > 0) {
    els.appShell?.style.setProperty("--thread-header-height", `${headerHeight}px`);
  }
  if (shellRect && messagesRect) {
    const messagesTop = Math.max(0, Math.ceil(messagesRect.top - shellRect.top));
    const messagesBottom = Math.max(0, Math.ceil(shellRect.bottom - messagesRect.bottom));
    els.appShell?.style.setProperty("--thread-messages-top", `${messagesTop}px`);
    els.appShell?.style.setProperty("--thread-messages-bottom", `${messagesBottom}px`);
  }
  clampMessagesScrollTop();
}

function cssPixelValue(value, fallback = 0) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function composerTextAreaMaxHeight(minHeight = 0) {
  const viewportHeight = window.visualViewport?.height || window.innerHeight || document.documentElement.clientHeight || 0;
  const hardCap = isMobileLayout() ? 180 : 220;
  const viewportCap = viewportHeight > 0 ? Math.round(viewportHeight * 0.32) : hardCap;
  return Math.max(minHeight, Math.min(hardCap, viewportCap));
}

function resizeComposerTextArea({ preserveViewport = false } = {}) {
  if (!els.messageText) return;
  const viewportState = preserveViewport
    ? captureMessageViewportState({ preferStickyBottom: composerHasFocus() })
    : null;
  const textarea = els.messageText;
  const previousHeight = textarea.getBoundingClientRect().height;
  textarea.style.height = "auto";
  const style = window.getComputedStyle(textarea);
  const minHeight = cssPixelValue(style.minHeight);
  const viewportMaxHeight = composerTextAreaMaxHeight(minHeight);
  const cssMaxHeight = cssPixelValue(style.maxHeight, viewportMaxHeight);
  const maxHeight = Math.max(minHeight, Math.min(cssMaxHeight, viewportMaxHeight));
  const nextHeight = Math.ceil(clamp(textarea.scrollHeight, minHeight, maxHeight));
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY = textarea.scrollHeight > nextHeight + 1 ? "auto" : "hidden";
  if (viewportState && Math.abs(nextHeight - previousHeight) > 1) {
    scheduleMessageViewportRestore(viewportState);
    return;
  }
  scheduleMessageViewportRestore(null);
}

function maxMessagesScrollTop() {
  if (!els.messages) return 0;
  return Math.max(0, els.messages.scrollHeight - els.messages.clientHeight);
}

function setMessagesScrollTop(value) {
  if (!els.messages) return;
  els.messages.scrollTop = clamp(Number(value) || 0, 0, maxMessagesScrollTop());
}

function clampMessagesScrollTop() {
  if (!els.messages) return false;
  const current = els.messages.scrollTop;
  const next = clamp(current, 0, maxMessagesScrollTop());
  if (Math.abs(next - current) < 1) return false;
  els.messages.scrollTop = next;
  return true;
}

function clampDocumentScroll() {
  const root = document.scrollingElement || document.documentElement;
  if (window.scrollX || window.scrollY) {
    window.scrollTo(0, 0);
  }
  if (root) {
    root.scrollLeft = 0;
    root.scrollTop = 0;
  }
}

function composerTextScrollRange() {
  if (!els.messageText) return 0;
  return Math.max(0, els.messageText.scrollHeight - els.messageText.clientHeight);
}

function beginComposerTextTouch(event) {
  if (!event.touches?.length) return;
  state.composerTouchStartY = event.touches[0].clientY;
}

function containComposerTextTouch(event) {
  if (!event.touches?.length || !els.messageText) return;
  event.stopPropagation();
  const currentY = event.touches[0].clientY;
  const deltaY = currentY - state.composerTouchStartY;
  state.composerTouchStartY = currentY;
  const scrollRange = composerTextScrollRange();
  if (scrollRange <= 1) {
    event.preventDefault();
    clampDocumentScroll();
    return;
  }
  const atTop = els.messageText.scrollTop <= 0;
  const atBottom = els.messageText.scrollTop >= scrollRange - 1;
  if ((deltaY > 0 && atTop) || (deltaY < 0 && atBottom)) {
    event.preventDefault();
    clampDocumentScroll();
  }
}

function syncVisualViewportMetrics() {
  const viewport = window.visualViewport;
  const height = Math.ceil(viewport?.height || window.innerHeight || document.documentElement.clientHeight || 0);
  const offsetTop = Math.ceil(viewport?.offsetTop || 0);
  const viewportKeyboardInset = viewport
    ? Math.max(0, Math.ceil(window.innerHeight - viewport.height - viewport.offsetTop))
    : 0;
  const nativeKeyboardInset = state.nativeKeyboardInset || 0;
  const observedMaxHeight = Math.max(state.maxVisualViewportHeight || 0, height);
  const reducedByViewport = observedMaxHeight - height;
  const viewportAlreadyMadeKeyboardRoom =
    nativeKeyboardInset > 0 && reducedByViewport > Math.max(36, Math.min(96, nativeKeyboardInset * 0.25));
  const keyboardInset = Math.max(viewportKeyboardInset, nativeKeyboardInset);
  const layoutKeyboardInset = viewportKeyboardInset > 0 || viewportAlreadyMadeKeyboardRoom ? 0 : nativeKeyboardInset;
  const layoutChanged =
    Boolean(state.lastVisualViewportHeight) &&
    (Math.abs(height - state.lastVisualViewportHeight) > 1 || layoutKeyboardInset !== state.lastLayoutKeyboardInset);
  const viewportState = layoutChanged
    ? captureMessageViewportState({ preferStickyBottom: composerHasFocus() })
    : null;
  document.documentElement.style.setProperty("--visual-viewport-height", `${height}px`);
  document.documentElement.style.setProperty("--visual-viewport-offset-top", `${offsetTop}px`);
  document.documentElement.style.setProperty("--keyboard-inset", `${keyboardInset}px`);
  document.documentElement.style.setProperty("--layout-keyboard-inset", `${layoutKeyboardInset}px`);
  document.body.classList.toggle("keyboard-open", keyboardInset > 0);
  clampDocumentScroll();
  resizeComposerTextArea();
  clampMessagesScrollTop();
  if (nativeKeyboardInset <= 0 || height > state.maxVisualViewportHeight) {
    state.maxVisualViewportHeight = height;
  }
  state.lastVisualViewportHeight = height;
  state.lastLayoutKeyboardInset = layoutKeyboardInset;
  if (viewportState) {
    scheduleMessageViewportRestore(viewportState);
  } else {
    scheduleMessageViewportRestore(null);
  }
}

function scheduleVisualViewportMetricsSync() {
  if (state.visualViewportFrame !== null) return;
  state.visualViewportFrame = requestAnimationFrame(() => {
    state.visualViewportFrame = null;
    syncVisualViewportMetrics();
  });
}

window.textingSetNativeKeyboardInset = (inset) => {
  const value = Math.max(0, Math.ceil(Number(inset) || 0));
  state.nativeKeyboardInset = value;
  syncVisualViewportMetrics();
  if (document.activeElement === els.messageText || document.activeElement === els.mediaUrls) {
    requestAnimationFrame(keepComposerInputVisible);
  }
  return true;
};

function keepComposerInputVisible() {
  if (!isMobileLayout()) return;
  const viewportState = captureMessageViewportState({ preferStickyBottom: true });
  syncVisualViewportMetrics();
  scheduleMessageViewportRestore(viewportState);
}

function composerHasFocus() {
  return document.activeElement === els.messageText || document.activeElement === els.mediaUrls;
}

function composerContainsFocusTarget(target) {
  return Boolean(target && els.composer?.contains(target));
}

function composerHasFocusWithin() {
  return composerContainsFocusTarget(document.activeElement);
}

function conversationListContainsFocusTarget(target) {
  return Boolean(target && els.conversationList?.contains(target));
}

function conversationListPointerDownIsPending() {
  return performance.now() < state.conversationListPointerDownUntil;
}

function noteConversationListPointerDown(event) {
  if (!event.target.closest(".conversation-item")) return;
  state.conversationListPointerDownUntil = performance.now() + 1200;
}

function handleComposerFocusIn() {
  renderConversationsPreservingScroll();
}

function handleComposerFocusOut(event) {
  if (composerContainsFocusTarget(event.relatedTarget)) return;
  if (saveComposerDraftForCurrentRecipients()) {
    if (conversationListContainsFocusTarget(event.relatedTarget) || conversationListPointerDownIsPending()) return;
    requestAnimationFrame(renderConversationsPreservingScroll);
  }
}

function shouldPreserveMessageViewport() {
  return (
    isMobileLayout() &&
    Boolean(state.currentConversationId) &&
    Boolean(els.messages) &&
    document.body.classList.contains("mobile-thread-open")
  );
}

function captureMessageViewportState({ preferStickyBottom = false } = {}) {
  if (!shouldPreserveMessageViewport()) return null;
  const stickToBottom =
    (state.messageBottomStickActive && !state.messageUserScrolledAwayFromBottom) ||
    isNearMessageBottom() ||
    (preferStickyBottom && !state.messageUserScrolledAwayFromBottom);
  return {
    stickToBottom,
    anchor: stickToBottom ? null : captureMessageScrollAnchor(),
    scrollTop: els.messages.scrollTop,
  };
}

function restoreMessageViewportState(viewportState) {
  updateComposerOffset();
  if (!viewportState) return;
  if (viewportState.stickToBottom) {
    setMessagesScrollTop(maxMessagesScrollTop());
    state.messageScrollAnchor = null;
    return;
  }
  if (viewportState.anchor && restoreMessageScrollAnchor(viewportState.anchor, viewportState.scrollTop)) {
    state.messageScrollAnchor = viewportState.anchor;
  }
}

function invalidateMessageLayoutCorrections({ userIntent = false } = {}) {
  state.messageLayoutToken += 1;
  if (state.messageLayoutFrame !== null) {
    cancelAnimationFrame(state.messageLayoutFrame);
    state.messageLayoutFrame = null;
  }
  if (userIntent) {
    state.messageUserIntentGeneration += 1;
  }
}

function scheduleMessageViewportRestore(viewportState) {
  if (!viewportState) {
    const conversationId = state.currentConversationId;
    const renderGeneration = state.messageRenderGeneration;
    requestAnimationFrame(() => {
      if (conversationId === state.currentConversationId && renderGeneration === state.messageRenderGeneration) {
        updateComposerOffset();
      }
    });
    return;
  }
  invalidateMessageLayoutCorrections();
  const token = state.messageLayoutToken;
  const conversationId = state.currentConversationId;
  const renderGeneration = state.messageRenderGeneration;
  const userIntentGeneration = state.messageUserIntentGeneration;
  const isCurrent = () =>
    token === state.messageLayoutToken &&
    conversationId === state.currentConversationId &&
    renderGeneration === state.messageRenderGeneration &&
    userIntentGeneration === state.messageUserIntentGeneration;
  const restore = () => {
    if (!isCurrent()) return;
    restoreMessageViewportState(viewportState);
  };
  state.messageLayoutFrame = requestAnimationFrame(() => {
    state.messageLayoutFrame = null;
    restore();
    if (!isCurrent()) return;
    state.messageLayoutFrame = requestAnimationFrame(() => {
      state.messageLayoutFrame = null;
      restore();
    });
  });
}

function isDetailColumnVisible() {
  const detailRail = document.querySelector(".detail-rail");
  return !isDetailsOverlayLayout() && detailRail && getComputedStyle(detailRail).display !== "none";
}

function clampColumnWidths(widths = state.columnWidths) {
  const shellWidth = els.appShell.clientWidth || window.innerWidth;
  const detailVisible = isDetailColumnVisible();
  const handleSpace = detailVisible ? COLUMN_LIMITS.handleWidth * 2 : COLUMN_LIMITS.handleWidth;
  const available = shellWidth - handleSpace;
  const rightMin = detailVisible ? COLUMN_LIMITS.rightMin : 0;
  const leftMax = Math.min(COLUMN_LIMITS.leftMax, available - COLUMN_LIMITS.threadMin - rightMin);
  const left = clamp(widths.left, COLUMN_LIMITS.leftMin, leftMax);
  const rightMax = Math.min(COLUMN_LIMITS.rightMax, available - left - COLUMN_LIMITS.threadMin);
  const right = clamp(widths.right, COLUMN_LIMITS.rightMin, rightMax);
  return { left, right };
}

function saveColumnWidths() {
  localStorage.setItem(COLUMN_WIDTHS_KEY, JSON.stringify(state.columnWidths));
}

function applyColumnWidths({ persist = false } = {}) {
  state.columnWidths = clampColumnWidths();
  els.appShell.style.setProperty("--conversation-column", `${state.columnWidths.left}px`);
  els.appShell.style.setProperty("--detail-column", `${state.columnWidths.right}px`);
  if (persist) saveColumnWidths();
}

function loadColumnWidths() {
  try {
    const saved = JSON.parse(localStorage.getItem(COLUMN_WIDTHS_KEY) || "{}");
    state.columnWidths = {
      left: Number.isFinite(saved.left) ? saved.left : state.columnWidths.left,
      right: Number.isFinite(saved.right) ? saved.right : state.columnWidths.right,
    };
  } catch {
    state.columnWidths = { left: 340, right: 330 };
  }
  applyColumnWidths();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeRegExp(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedText(value, terms = []) {
  const text = String(value || "");
  const uniqueTerms = [...new Set(terms.map((term) => String(term || "").trim()).filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  );
  if (!text || !uniqueTerms.length) return escapeHtml(text);
  const pattern = new RegExp(`(${uniqueTerms.map(escapeRegExp).join("|")})`, "gi");
  let cursor = 0;
  let html = "";
  for (const match of text.matchAll(pattern)) {
    html += escapeHtml(text.slice(cursor, match.index));
    html += `<mark>${escapeHtml(match[0])}</mark>`;
    cursor = match.index + match[0].length;
  }
  html += escapeHtml(text.slice(cursor));
  return html;
}

function bootstrapSettingValue(key, fallback = "") {
  const sections = state.bootstrap?.settings?.sections || [];
  for (const section of sections) {
    const field = (section.fields || []).find((item) => item.key === key);
    if (field) return field.value ?? fallback;
  }
  return fallback;
}

function resolveLanguage(value) {
  const raw = String(value || "auto").toLowerCase();
  if (["en", "es", "fr"].includes(raw)) return raw;
  const browser = String(navigator.language || "en").toLowerCase();
  if (browser.startsWith("es")) return "es";
  if (browser.startsWith("fr")) return "fr";
  return "en";
}

function applyStaticTranslations() {
  document.documentElement.lang = state.language;
  updateDocumentTitle();
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    if (element.dataset.i18nDynamic === "true" || element === els.threadKind || element === els.threadTitle) return;
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    element.setAttribute("title", t(element.dataset.i18nTitle));
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  if (els.newMessagesButton) updateNewMessagesAffordance();
  renderStatsPeriodOptions();
}

function updateDocumentTitle() {
  const unreadCount = Number(state.bootstrap?.stats?.unread_conversations) || 0;
  const prefix = unreadCount > 0 ? `(${unreadCount}) ` : "";
  document.title = `${prefix}${t("app.title")}`;
}

function syncUnreadConversationCount(value) {
  if (value === null || value === undefined || value === "") return false;
  const unreadCount = Number(value);
  if (!Number.isFinite(unreadCount) || !state.bootstrap?.stats) return false;
  state.bootstrap.stats.unread_conversations = Math.max(0, Math.trunc(unreadCount));
  renderCategoryTabs();
  return true;
}

function restoreThreadHeaderAfterStaticTranslations() {
  if (state.currentConversation || els.threadPane.classList.contains("recipients-visible")) {
    renderThreadHeader();
    return;
  }
  if (state.currentConversationId) {
    const conversation = state.conversations.find((item) => item.id === state.currentConversationId);
    if (conversation) {
      els.threadKind.textContent = conversation.kind === "group" ? t("thread.group") : t("thread.direct");
      els.threadTitle.textContent = conversation.title || t("thread.conversation");
    }
    return;
  }
  els.threadKind.textContent = t("thread.conversation");
  els.threadTitle.textContent = t("thread.select");
}

function normalizeHotkey(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return "";
  const aliases = {
    cmd: "meta",
    command: "meta",
    option: "alt",
    control: "ctrl",
    return: "enter",
    esc: "escape",
    spacebar: "space",
    " ": "space",
  };
  const parts = raw
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => aliases[part] || part);
  const modifiers = new Set();
  let key = "";
  for (const part of parts) {
    if (["meta", "ctrl", "alt", "shift"].includes(part)) {
      modifiers.add(part);
    } else {
      key = aliases[part] || part;
    }
  }
  if (!key) return "";
  const ordered = ["meta", "ctrl", "alt", "shift"].filter((modifier) => modifiers.has(modifier));
  ordered.push(key);
  return ordered.join("+");
}

function hotkeyFromEvent(event) {
  const modifiers = [];
  if (event.metaKey) modifiers.push("meta");
  if (event.ctrlKey) modifiers.push("ctrl");
  if (event.altKey) modifiers.push("alt");
  if (event.shiftKey) modifiers.push("shift");
  let key = event.key === " " ? "space" : String(event.key || "").toLowerCase();
  if (key === "arrowup") key = "up";
  if (key === "arrowdown") key = "down";
  if (key === "arrowleft") key = "left";
  if (key === "arrowright") key = "right";
  return normalizeHotkey([...modifiers, key].join("+"));
}

function configureHotkeys() {
  state.hotkeysEnabled = String(bootstrapSettingValue("hotkeys.enabled", "1")) === "1";
  state.hotkeys = {};
  for (const [command, fallback] of Object.entries(HOTKEY_DEFAULTS)) {
    const normalized = normalizeHotkey(bootstrapSettingValue(`hotkeys.${command}`, fallback));
    if (normalized) state.hotkeys[normalized] = command;
  }
}

function configureAutoRefresh() {
  const rawSeconds = Number(bootstrapSettingValue("behavior.auto_refresh_seconds", "5"));
  if (!Number.isFinite(rawSeconds) || rawSeconds <= 0) {
    state.autoRefreshSeconds = 0;
    clearAutoRefresh();
    scheduleStatusPoll();
    return;
  }
  state.autoRefreshSeconds = Math.max(MIN_AUTO_REFRESH_SECONDS, Math.round(rawSeconds));
  scheduleAutoRefresh();
  scheduleStatusPoll();
}

function settingBool(key, fallback = false) {
  const value = String(bootstrapSettingValue(key, fallback ? "1" : "0")).trim().toLowerCase();
  return ["1", "true", "yes", "on"].includes(value);
}

function enterToSendEnabled() {
  const mobile = isMobileDevice();
  const bootstrapKey = mobile ? "enter_to_send_mobile" : "enter_to_send_desktop";
  const settingKey = mobile ? "behavior.enter_to_send_mobile" : "behavior.enter_to_send_desktop";
  const configured = state.bootstrap?.[bootstrapKey];
  return typeof configured === "boolean" ? configured : settingBool(settingKey, !mobile);
}

function configureSounds() {
  const sendTone = String(bootstrapSettingValue("sounds.send_tone", "ascending")).trim().toLowerCase();
  const receiveTone = String(bootstrapSettingValue("sounds.receive_tone", "chime")).trim().toLowerCase();
  const receiveMode = String(bootstrapSettingValue("sounds.receive_mode", "auto")).trim().toLowerCase();
  const rawVolume = Number(bootstrapSettingValue("sounds.volume", "45"));
  state.soundSettings = {
    sendEnabled: settingBool("sounds.send_enabled", true),
    sendTone: SOUND_TONES.has(sendTone) ? sendTone : "ascending",
    receiveMode: ["auto", "on", "off"].includes(receiveMode) ? receiveMode : "auto",
    receiveTone: SOUND_TONES.has(receiveTone) ? receiveTone : "chime",
    volume: clamp(Number.isFinite(rawVolume) ? rawVolume : 45, 0, 100) / 100,
  };
}

function configureComposerDisplay() {
  document.body.classList.toggle("composer-counter-hidden", !settingBool("behavior.show_composer_counter", true));
}

function ntfyNotificationsActive() {
  return settingBool("notifications.ntfy_enabled", false) && Boolean(String(bootstrapSettingValue("notifications.ntfy_endpoint", "")).trim());
}

function receiveSoundEnabled() {
  const mode = state.soundSettings.receiveMode;
  if (mode === "on") return true;
  if (mode === "off") return false;
  return !ntfyNotificationsActive();
}

function audioContext() {
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!state.audioContext) {
    state.audioContext = new AudioContextCtor();
  }
  return state.audioContext;
}

function unlockAudio() {
  const context = audioContext();
  if (!context) return;
  context.resume?.().catch(() => {});
  state.audioUnlocked = true;
}

function toneSequence(name) {
  if (name === "chime") {
    return [
      { frequency: 659.25, duration: 0.08, gain: 0.38 },
      { frequency: 987.77, duration: 0.15, gain: 0.26, gap: 0.025 },
    ];
  }
  if (name === "pop") {
    return [
      { frequency: 349.23, duration: 0.045, gain: 0.36 },
      { frequency: 523.25, duration: 0.07, gain: 0.26, gap: 0.018 },
    ];
  }
  if (name === "bell") {
    return [
      { frequency: 783.99, duration: 0.1, gain: 0.32 },
      { frequency: 1174.66, duration: 0.17, gain: 0.22, gap: 0.035 },
    ];
  }
  return [
    { frequency: 440, duration: 0.055, gain: 0.34 },
    { frequency: 554.37, duration: 0.055, gain: 0.3, gap: 0.018 },
    { frequency: 659.25, duration: 0.085, gain: 0.25, gap: 0.018 },
  ];
}

function playTone(name) {
  const context = audioContext();
  if (!context) return;
  context.resume?.().catch(() => {});
  const volume = clamp(state.soundSettings.volume || 0, 0, 1);
  if (volume <= 0) return;
  let cursor = context.currentTime + 0.015;
  for (const note of toneSequence(name)) {
    cursor += note.gap || 0;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(note.frequency, cursor);
    gain.gain.setValueAtTime(0.0001, cursor);
    gain.gain.linearRampToValueAtTime(volume * note.gain, cursor + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, cursor + note.duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(cursor);
    oscillator.stop(cursor + note.duration + 0.02);
    cursor += note.duration;
  }
}

function playMessageSound(kind) {
  if (kind === "send") {
    if (!state.soundSettings.sendEnabled) return;
    playTone(state.soundSettings.sendTone);
    return;
  }
  if (kind === "receive" && receiveSoundEnabled()) {
    playTone(state.soundSettings.receiveTone);
  }
}

function applyRuntimeSettings() {
  window.SwitchboardAndroid?.refreshNotifications?.();
  state.language = resolveLanguage(bootstrapSettingValue("ui.language", "auto"));
  configureHotkeys();
  configureAutoRefresh();
  configureSounds();
  configureComposerDisplay();
  applyStaticTranslations();
  restoreThreadHeaderAfterStaticTranslations();
  if (isLimitedUser()) {
    const preferences = state.bootstrap?.preferences || {};
    applyTheme(preferences.theme_family || "switchboard", {
      mode: preferences.theme_mode || "light",
      persistFamily: true,
      persistMode: true,
    });
  } else {
    applyTheme(bootstrapSettingValue("ui.theme_family", currentThemeFamily()), {
      mode: currentThemeMode(),
      persistFamily: true,
      persistMode: false,
    });
  }
  updateDetailsControls();
}

function isLimitedUser() {
  return Boolean(state.bootstrap?.access?.limited);
}

function focusAndSelect(element) {
  if (!element) return;
  element.focus();
  element.select?.();
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    }
    if (response.status === 503 && String(payload.error || "").includes("sign-in is not configured")) {
      window.location.href = "/login?setup=1";
    }
    throw new Error(payload.error || `Request failed: ${response.status}`);
  }
  return payload;
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => els.toast.classList.remove("visible"), 4200);
}

function settingSourceLabel(field) {
  if (!field.has_value) return t("source.not_set");
  if (field.source === "saved") return t("source.saved");
  if (field.source === "env") return t("source.env");
  return t("source.default");
}

function settingsAnchor(name) {
  return `settings-${String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section"}`;
}

function renderSettingsNav(sections) {
  if (!els.settingsNav) return;
  const items = [
    { name: t("security.title"), anchor: "securitySettings" },
    { name: t("users.title"), anchor: "settings-users" },
    { name: t("tabs.numbers"), anchor: "settings-numbers" },
  ].concat(
    sections.map((section) => ({ name: section.name, anchor: settingsAnchor(section.name) })),
  );
  els.settingsNav.innerHTML = items
    .map(
      (item, index) => `
        <button class="settings-nav-button ${index === 0 ? "active" : ""}" type="button" data-settings-anchor="${escapeHtml(item.anchor)}">
          ${escapeHtml(item.name)}
        </button>`,
    )
    .join("");
}

function limitedUserIdentityOptions(selectedId = "") {
  return (state.bootstrap?.identities || [])
    .filter((identity) => identity.is_active)
    .map(
      (identity) => `
        <option value="${escapeHtml(identity.id)}" ${String(identity.id) === String(selectedId) ? "selected" : ""}>
          ${escapeHtml(identity.label)} · ${escapeHtml(phoneDisplay(identity.phone_number))}
        </option>`,
    )
    .join("");
}

function renderLimitedUsersSection() {
  const users = state.limitedUsers || [];
  const cards = users
    .map(
      (user) => `
        <article class="setting-field limited-user-card" data-limited-user-id="${escapeHtml(user.id)}">
          <div class="limited-user-grid">
            <label>
              <span>${escapeHtml(t("users.username"))}</span>
              <input class="limited-user-username" type="text" autocomplete="off" value="${escapeHtml(user.username)}" />
            </label>
            <label>
              <span>${escapeHtml(t("users.assigned_number"))}</span>
              <select class="limited-user-identity">${limitedUserIdentityOptions(user.identity_id)}</select>
            </label>
            <label>
              <span>${escapeHtml(t("users.new_password"))}</span>
              <input class="limited-user-password" type="password" autocomplete="new-password" />
            </label>
            <label class="limited-user-active">
              <input class="limited-user-enabled" type="checkbox" ${user.is_active ? "checked" : ""} />
              <span>${escapeHtml(t("users.active"))}</span>
            </label>
          </div>
          <div class="limited-user-actions">
            <button class="small-button done-button" type="button" data-limited-user-action="save">${escapeHtml(t("users.save"))}</button>
            <button class="small-button danger-button" type="button" data-limited-user-action="remove">${escapeHtml(t("users.remove"))}</button>
          </div>
        </article>`,
    )
    .join("");
  return `
    <section class="settings-section" id="settings-users">
      <div class="settings-section-heading">
        <h3>${escapeHtml(t("users.title"))}</h3>
      </div>
      <p class="setting-help">${escapeHtml(t("users.help"))}</p>
      <div class="setting-field limited-user-card limited-user-create">
        <div class="limited-user-grid">
          <label>
            <span>${escapeHtml(t("users.username"))}</span>
            <input class="limited-user-username" type="text" autocomplete="off" />
          </label>
          <label>
            <span>${escapeHtml(t("users.password"))}</span>
            <input class="limited-user-password" type="password" autocomplete="new-password" />
          </label>
          <label>
            <span>${escapeHtml(t("users.assigned_number"))}</span>
            <select class="limited-user-identity">${limitedUserIdentityOptions()}</select>
          </label>
        </div>
        <div class="limited-user-actions">
          <button class="small-button done-button" type="button" data-limited-user-action="create">${escapeHtml(t("users.add"))}</button>
        </div>
      </div>
      <div class="limited-user-list">${cards}</div>
    </section>`;
}

function renderLimitedPreferences(preferences = state.bootstrap?.preferences || {}) {
  const family = normalizeThemeFamily(preferences.theme_family || currentThemeFamily());
  const mode = normalizeThemeMode(preferences.theme_mode || currentThemeMode());
  els.securitySettings.hidden = true;
  els.settingsNav.innerHTML = `
    <button class="settings-nav-button active" type="button" data-settings-anchor="settings-appearance">
      ${escapeHtml(t("preferences.appearance"))}
    </button>
    <button class="settings-nav-button" type="button" data-settings-anchor="settings-reading">
      ${escapeHtml(t("preferences.reading"))}
    </button>`;
  els.settingsSections.innerHTML = `
    <section class="settings-section" id="settings-appearance">
      <div class="settings-section-heading"><h3>${escapeHtml(t("preferences.appearance"))}</h3></div>
      <div class="settings-fields">
        <label class="setting-field">
          <span><strong>${escapeHtml(t("preferences.theme_family"))}</strong></span>
          <select data-preference-key="theme_family">
            ${THEME_FAMILIES.map(
              (option) => `<option value="${escapeHtml(option.id)}" ${option.id === family ? "selected" : ""}>${escapeHtml(t(option.labelKey))}</option>`,
            ).join("")}
          </select>
        </label>
        <label class="setting-field">
          <span><strong>${escapeHtml(t("preferences.theme_mode"))}</strong></span>
          <select data-preference-key="theme_mode">
            <option value="light" ${mode === "light" ? "selected" : ""}>${escapeHtml(t("preferences.light"))}</option>
            <option value="dark" ${mode === "dark" ? "selected" : ""}>${escapeHtml(t("preferences.dark"))}</option>
          </select>
        </label>
      </div>
    </section>
    <section class="settings-section" id="settings-reading">
      <div class="settings-section-heading"><h3>${escapeHtml(t("preferences.reading"))}</h3></div>
      <div class="settings-fields">
        <label class="setting-field setting-toggle">
          <span>
            <strong>${escapeHtml(t("preferences.mark_read_on_open"))}</strong>
            <small class="setting-help">${escapeHtml(t("preferences.mark_read_on_open_help"))}</small>
          </span>
          <input type="checkbox" data-preference-key="mark_read_on_open" ${preferences.mark_read_on_open !== false ? "checked" : ""} />
        </label>
      </div>
    </section>${nativeNotificationSettingsHtml()}`;
  els.statsButton.hidden = true;
  els.databaseDownloadButton.hidden = true;
  if (els.settingsSetupButton) els.settingsSetupButton.hidden = true;
  els.settingsForm.querySelector(".settings-header h2").textContent = t("preferences.title");
  els.settingsForm.querySelector(".settings-header p").textContent = t("preferences.description");
}

function backupCodeList(codes = []) {
  if (!codes.length) return "";
  return `
    <div class="two-factor-codes" aria-label="${escapeHtml(t("security.backup_codes"))}">
      ${codes.map((code) => `<code>${escapeHtml(code)}</code>`).join("")}
    </div>`;
}

function renderTwoFactorSetup() {
  const setup = state.twoFactorSetup;
  if (!setup) return "";
  const qrImage = setup.qr_svg
    ? `<img class="two-factor-qr" src="${escapeHtml(setup.qr_svg)}" alt="${escapeHtml(t("security.scan_qr"))}" />`
    : `<div class="two-factor-qr two-factor-qr-empty">${escapeHtml(t("security.manual_secret"))}</div>`;
  return `
    <div class="two-factor-setup">
      <div class="two-factor-setup-hero">
        ${qrImage}
        <div class="two-factor-setup-copy">
          <strong>${escapeHtml(t("security.scan_qr"))}</strong>
          <p class="setting-help">${escapeHtml(t("security.setup_help"))}</p>
          <div class="two-factor-secret-row">
            <span>
              <strong>${escapeHtml(t("security.manual_secret"))}</strong>
              <code>${escapeHtml(setup.secret || "")}</code>
            </span>
            <button class="small-button" type="button" data-copy-two-factor="${escapeHtml(setup.secret || "")}">${escapeHtml(t("security.copy"))}</button>
          </div>
        </div>
      </div>
      <div class="two-factor-backups">
        <strong>${escapeHtml(t("security.backup_codes"))}</strong>
        <p class="setting-help">${escapeHtml(t("security.backup_codes_note"))}</p>
        ${backupCodeList(setup.backup_codes || [])}
      </div>
      <label class="two-factor-inline-field">
        <span>${escapeHtml(t("security.auth_code"))}</span>
        <input class="two-factor-setup-code" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="${escapeHtml(t("security.auth_code_placeholder"))}" />
      </label>
      <div class="two-factor-actions">
        <button class="small-button done-button" type="button" data-two-factor-action="enable">${escapeHtml(t("security.verify_enable"))}</button>
        <button class="small-button" type="button" data-two-factor-action="cancel-setup">${escapeHtml(t("common.cancel"))}</button>
      </div>
    </div>`;
}

function renderAccountSettings(status = state.twoFactor) {
  const username = status?.username || "";
  const disabled = status?.auth_disabled ? "disabled" : "";
  return `
    <div class="setting-field account-card">
      <span>
        <strong>${escapeHtml(t("security.account"))}</strong>
        <small>${escapeHtml(t("security.account_help"))}</small>
      </span>
      <div class="account-settings-grid">
        <label class="two-factor-inline-field">
          <span>${escapeHtml(t("security.username"))}</span>
          <input class="account-username" type="text" autocomplete="username" value="${escapeHtml(username)}" ${disabled} />
        </label>
        <label class="two-factor-inline-field">
          <span>${escapeHtml(t("security.current_password"))}</span>
          <input class="account-current-password" type="password" autocomplete="current-password" ${disabled} />
        </label>
        <label class="two-factor-inline-field">
          <span>${escapeHtml(t("security.new_password"))}</span>
          <input class="account-new-password" type="password" autocomplete="new-password" ${disabled} />
        </label>
        <label class="two-factor-inline-field">
          <span>${escapeHtml(t("security.confirm_password"))}</span>
          <input class="account-confirm-password" type="password" autocomplete="new-password" ${disabled} />
        </label>
      </div>
      <div class="two-factor-actions">
        <button class="small-button done-button" type="button" data-account-action="save" ${disabled}>${escapeHtml(t("security.save_account"))}</button>
      </div>
    </div>`;
}

function renderTwoFactorBackupCodes() {
  if (!state.twoFactorBackupCodes.length) return "";
  return `
    <div class="two-factor-backups two-factor-backups-new">
      <strong>${escapeHtml(t("security.backup_codes"))}</strong>
      <p class="setting-help">${escapeHtml(t("security.backup_codes_note"))}</p>
      ${backupCodeList(state.twoFactorBackupCodes)}
    </div>`;
}

function renderTwoFactorSettings(status = state.twoFactor) {
  if (!els.securitySettings) return;
  const enabled = Boolean(status?.enabled);
  const available = Boolean(status?.available);
  const envManaged = Boolean(status?.env_managed);
  const canDisable = Boolean(status?.can_disable);
  const sourceLabel = envManaged ? t("security.2fa_env") : enabled ? t("security.2fa_enabled") : t("security.2fa_disabled");
  const statusText = enabled ? t("security.enabled") : t("security.disabled");
  const envNote = envManaged ? `<p class="setting-help">${escapeHtml(t("security.env_note"))}</p>` : "";
  const passwordField = `
    <label class="two-factor-inline-field">
      <span>${escapeHtml(t("security.current_password"))}</span>
      <input class="two-factor-current-password" type="password" autocomplete="current-password" placeholder="${escapeHtml(t("security.current_password_placeholder"))}" />
    </label>`;
  const codeField = `
    <label class="two-factor-inline-field">
      <span>${escapeHtml(t("security.auth_code"))}</span>
      <input class="two-factor-current-code" type="text" autocomplete="one-time-code" placeholder="${escapeHtml(t("security.auth_code_placeholder"))}" />
    </label>`;

  let body = "";
  if (!available) {
    body = `<p class="setting-help">${escapeHtml(t("security.unavailable"))}</p>`;
  } else if (state.twoFactorSetup) {
    body = renderTwoFactorSetup();
  } else if (enabled) {
    body = `
      <p class="setting-help">${escapeHtml(statusText)}</p>
      ${envNote}
      ${renderTwoFactorBackupCodes()}
      ${passwordField}
      ${codeField}
      <div class="two-factor-actions">
        <button class="small-button" type="button" data-two-factor-action="backup-codes">${escapeHtml(t("security.regenerate_backup"))}</button>
        <button class="small-button danger-button" type="button" data-two-factor-action="disable" ${canDisable ? "" : "disabled"}>${escapeHtml(t("security.disable"))}</button>
      </div>`;
  } else {
    body = `
      <p class="setting-help">${escapeHtml(statusText)}</p>
      ${renderTwoFactorBackupCodes()}
      ${passwordField}
      <div class="two-factor-actions">
        <button class="small-button done-button" type="button" data-two-factor-action="setup">${escapeHtml(t("security.start_setup"))}</button>
      </div>`;
  }

  els.securitySettings.innerHTML = `
    <div class="settings-section-heading">
      <h3>${escapeHtml(t("security.title"))}</h3>
      <span class="settings-pill ${enabled ? "on" : ""}">${escapeHtml(sourceLabel)}</span>
    </div>
    ${renderAccountSettings(status)}
    <div class="setting-field two-factor-card">
      <span>
        <strong>${escapeHtml(t("security.2fa"))}</strong>
        <small>${escapeHtml(sourceLabel)}</small>
      </span>
      ${body}
    </div>`;
}

function nativeNotificationSettingsHtml() {
  if (!window.SwitchboardAndroid?.showNotificationSettings) return "";
  return `<section class="settings-section">
    <button class="small-button" type="button" data-native-notification-settings>${escapeHtml(t("notifications.phone_settings"))}</button>
  </section>`;
}

function renderSettings(payload = state.bootstrap?.settings) {
  const sections = payload?.sections || [];
  els.securitySettings.hidden = false;
  els.statsButton.hidden = false;
  els.databaseDownloadButton.hidden = false;
  if (els.settingsSetupButton) els.settingsSetupButton.hidden = false;
  els.settingsForm.querySelector(".settings-header h2").textContent = t("settings.title");
  els.settingsForm.querySelector(".settings-header p").textContent = t("settings.description");
  renderSettingsNav(sections);
  renderTwoFactorSettings();
  const defaultProvider = state.bootstrap?.messaging_provider || "telnyx";
  const numbersSection = `
    <section class="settings-section" id="settings-numbers">
      <div class="settings-section-heading">
        <h3>${escapeHtml(t("tabs.numbers"))}</h3>
      </div>
      <p class="setting-help">${escapeHtml(t("identities.settings_help"))}</p>
      <div class="settings-fields settings-number-fields">
        <label class="setting-field">
          <span><strong>${escapeHtml(t("identities.phone"))}</strong></span>
          <input class="settings-identity-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+15551234567" />
        </label>
        <label class="setting-field">
          <span><strong>${escapeHtml(t("identities.label"))}</strong></span>
          <input class="settings-identity-label" type="text" autocomplete="off" placeholder="${escapeHtml(t("identities.label_optional"))}" />
        </label>
        <label class="setting-field">
          <span><strong>${escapeHtml(t("identities.provider"))}</strong></span>
          <select class="settings-identity-provider">
            <option value="telnyx" ${defaultProvider === "telnyx" ? "selected" : ""}>Telnyx</option>
            <option value="twilio" ${defaultProvider === "twilio" ? "selected" : ""}>Twilio</option>
          </select>
        </label>
        <div class="setting-field settings-number-action">
          <span><strong>${escapeHtml(t("identities.add"))}</strong></span>
          <button class="small-button done-button settings-add-identity" type="button">${escapeHtml(t("identities.add_submit"))}</button>
        </div>
      </div>
    </section>`;
  els.settingsSections.innerHTML = nativeNotificationSettingsHtml() + renderLimitedUsersSection() + numbersSection + sections
    .map(
      (section) => `
        <section class="settings-section" id="${escapeHtml(settingsAnchor(section.name))}">
          <div class="settings-section-heading">
            <h3>${escapeHtml(section.name)}</h3>
          </div>
          <div class="settings-fields">
            ${(section.fields || []).map(renderSettingField).join("")}
          </div>
        </section>`,
    )
    .join("");
}

function voiceGreetingPreview(url) {
  if (!url) return "";
  return `<audio class="voice-greeting-preview" controls preload="metadata" src="${escapeHtml(url)}"></audio>`;
}

function renderVoiceGreetingSettingField(field, key, source, help) {
  return `
    <div class="setting-field setting-upload-field">
      <span>
        <strong>${escapeHtml(field.label)}</strong>
        <small>${source}</small>
        ${help}
      </span>
      <input
        class="setting-voice-greeting-url"
        data-setting-key="${key}"
        data-setting-type="url"
        type="url"
        value="${escapeHtml(field.value || "")}"
        autocomplete="off"
      />
      <div class="voice-upload-row">
        <label class="small-button voice-greeting-upload-control">
          <span>${escapeHtml(t("voice.upload_greeting"))}</span>
          <input class="hidden-file-input setting-voice-greeting-file" type="file" accept="audio/*" />
        </label>
        ${voiceGreetingPreview(field.value || "")}
      </div>
    </div>`;
}

function renderSettingField(field) {
  const key = escapeHtml(field.key);
  const source = escapeHtml(settingSourceLabel(field));
  const help = field.help ? `<p class="setting-help">${escapeHtml(field.help)}</p>` : "";
  if (field.key === "voice.voicemail_greeting_media_url") {
    return renderVoiceGreetingSettingField(field, key, source, help);
  }
  if (field.type === "bool") {
    const checked = String(field.value || "0") === "1" ? "checked" : "";
    return `
      <label class="setting-field setting-toggle">
        <span>
          <strong>${escapeHtml(field.label)}</strong>
          <small>${source}</small>
          ${help}
        </span>
        <input data-setting-key="${key}" data-setting-type="bool" type="checkbox" ${checked} />
      </label>`;
  }
  if (field.type === "select") {
    return `
      <label class="setting-field">
        <span>
          <strong>${escapeHtml(field.label)}</strong>
          <small>${source}</small>
          ${help}
        </span>
        <select data-setting-key="${key}" data-setting-type="select">
          ${(field.options || [])
            .map((option) => {
              const selected = option.value === field.value ? "selected" : "";
              return `<option value="${escapeHtml(option.value)}" ${selected}>${escapeHtml(option.label)}</option>`;
            })
            .join("")}
        </select>
      </label>`;
  }
  if (field.secret) {
    const placeholder = field.has_value ? `${settingSourceLabel(field)} - leave blank to keep` : "Not set";
    const clearControl = field.has_value && field.source === "saved"
      ? `<label class="setting-clear"><input data-clear-setting="${key}" type="checkbox" /> Clear saved value</label>`
      : "";
    return `
      <label class="setting-field">
        <span>
          <strong>${escapeHtml(field.label)}</strong>
          <small>${source}</small>
          ${help}
        </span>
        <input
          data-setting-key="${key}"
          data-setting-type="secret"
          type="password"
          placeholder="${escapeHtml(placeholder)}"
          autocomplete="off"
        />
        ${clearControl}
      </label>`;
  }
  const inputType = field.type === "number" ? "number" : field.type === "url" ? "url" : "text";
  const min = field.type === "number" ? ` min="0"` : "";
  return `
    <label class="setting-field">
      <span>
        <strong>${escapeHtml(field.label)}</strong>
        <small>${source}</small>
        ${help}
      </span>
      <input
        data-setting-key="${key}"
        data-setting-type="${escapeHtml(field.type)}"
        type="${inputType}"
        value="${escapeHtml(field.value || "")}"
        autocomplete="off"
        ${min}
      />
    </label>`;
}

async function openSettings() {
  try {
    if (isLimitedUser()) {
      const preferences = await api("/api/preferences");
      state.bootstrap.preferences = preferences;
      state.bootstrap.mark_read_on_open = preferences.mark_read_on_open !== false;
      renderLimitedPreferences(preferences);
      els.settingsModal.classList.remove("hidden");
      els.settingsModal.focus();
      syncNativePullRefreshEnabled();
      return;
    }
    const [payload, twoFactor, usersPayload] = await Promise.all([
      api("/api/settings"),
      api("/api/auth/2fa"),
      api("/api/users"),
    ]);
    if (state.bootstrap) {
      state.bootstrap.settings = payload;
    }
    state.twoFactor = twoFactor;
    state.limitedUsers = usersPayload.users || [];
    state.twoFactorSetup = null;
    state.twoFactorBackupCodes = [];
    renderSettings(payload);
    els.settingsModal.classList.remove("hidden");
    els.settingsModal.focus();
    syncNativePullRefreshEnabled();
  } catch (error) {
    toast(error.message);
  }
}

function closeSettings() {
  els.settingsModal.classList.add("hidden");
  state.twoFactorSetup = null;
  state.twoFactorBackupCodes = [];
  syncNativePullRefreshEnabled();
}

function isSetupWizardOpen() {
  return Boolean(els.setupWizardModal && !els.setupWizardModal.classList.contains("hidden"));
}

function setupWizardStep() {
  return SETUP_WIZARD_STEPS[state.setupWizard.stepIndex] || SETUP_WIZARD_STEPS[0];
}

function setupRequirement(kind = "optional") {
  const key = kind === "required" ? "setup.required" : kind === "incoming" ? "setup.required_incoming" : "setup.optional";
  return `<span class="setup-requirement setup-requirement-${escapeHtml(kind)}">${escapeHtml(t(key))}</span>`;
}

function setupSettingsFields() {
  return (state.setupWizard.settings?.sections || []).flatMap((section) => section.fields || []);
}

function setupSettingDefinition(key) {
  return setupSettingsFields().find((field) => field.key === key) || null;
}

function setupDraftHas(key) {
  return Object.prototype.hasOwnProperty.call(state.setupWizard.draftSettings, key);
}

function setupDraftValue(key, fallback = "") {
  if (setupDraftHas(key)) return state.setupWizard.draftSettings[key];
  const field = setupSettingDefinition(key);
  if (!field || field.secret) return fallback;
  return field.value ?? fallback;
}

function setupSettingConfigured(key) {
  const field = setupSettingDefinition(key);
  const draft = setupDraftValue(key, "");
  return Boolean(String(draft ?? "").trim() || field?.has_value);
}

function setupFieldSource(field) {
  if (!field) return "";
  return `<small class="setup-field-source">${escapeHtml(settingSourceLabel(field))}</small>`;
}

function setupSettingFieldHtml({
  key,
  labelKey,
  requirement = "optional",
  type = null,
  options = null,
  placeholder = "",
}) {
  const field = setupSettingDefinition(key);
  const fieldType = type || field?.type || "text";
  const id = `setup-field-${String(key).replace(/[^a-z0-9]+/gi, "-")}`;
  const value = setupDraftValue(key, fieldType === "bool" ? false : "");
  const source = setupFieldSource(field);
  const header = `<span class="setup-field-label"><strong>${escapeHtml(t(labelKey))}</strong>${setupRequirement(requirement)}</span>${source}`;
  if (fieldType === "bool") {
    return `
      <label class="setup-field setup-toggle-field" for="${escapeHtml(id)}">
        <span>${header}</span>
        <input id="${escapeHtml(id)}" data-setup-setting-key="${escapeHtml(key)}" data-setup-setting-type="bool" type="checkbox" ${valueIsTruthy(value) ? "checked" : ""} />
      </label>`;
  }
  if (fieldType === "select") {
    const choices = options || field?.options || [];
    return `
      <label class="setup-field" for="${escapeHtml(id)}">
        <span>${header}</span>
        <select id="${escapeHtml(id)}" data-setup-setting-key="${escapeHtml(key)}" data-setup-setting-type="select">
          ${choices.map((option) => `<option value="${escapeHtml(option.value)}" ${String(option.value) === String(value) ? "selected" : ""}>${escapeHtml(option.labelKey ? t(option.labelKey) : option.label)}</option>`).join("")}
        </select>
      </label>`;
  }
  const secret = fieldType === "secret" || Boolean(field?.secret);
  const inputType = secret ? "password" : fieldType === "url" ? "url" : fieldType === "tel" ? "tel" : "text";
  const secretPlaceholder = field?.has_value ? t("setup.secret_configured") : placeholder;
  return `
    <label class="setup-field" for="${escapeHtml(id)}">
      <span>${header}</span>
      <input
        id="${escapeHtml(id)}"
        data-setup-setting-key="${escapeHtml(key)}"
        data-setup-setting-type="${escapeHtml(secret ? "secret" : fieldType)}"
        type="${escapeHtml(inputType)}"
        value="${escapeHtml(value)}"
        placeholder="${escapeHtml(secret ? secretPlaceholder : placeholder)}"
        autocomplete="off"
      />
    </label>`;
}

function setupCardHeader(titleKey, requirement = "optional") {
  return `<div class="setup-card-header"><h4>${escapeHtml(t(titleKey))}</h4>${setupRequirement(requirement)}</div>`;
}

function renderSetupProviderStep() {
  const selected = state.setupWizard.provider;
  return `
    <section class="setup-card setup-provider-card">
      ${setupCardHeader("setup.provider_card", "required")}
      <div class="setup-provider-choices" role="radiogroup" aria-label="${escapeHtml(t("setup.provider_card"))}">
        <label class="setup-choice-card ${selected === "telnyx" ? "selected" : ""}">
          <span class="setup-choice-heading"><input type="radio" name="setup-provider" value="telnyx" data-setup-provider ${selected === "telnyx" ? "checked" : ""} /><strong>Telnyx</strong>${setupRequirement("required")}</span>
          <span>${escapeHtml(t("setup.telnyx_help"))}</span>
        </label>
        <label class="setup-choice-card ${selected === "twilio" ? "selected" : ""}">
          <span class="setup-choice-heading"><input type="radio" name="setup-provider" value="twilio" data-setup-provider ${selected === "twilio" ? "checked" : ""} /><strong>Twilio</strong>${setupRequirement("required")}</span>
          <span>${escapeHtml(t("setup.twilio_help"))}</span>
        </label>
      </div>
    </section>`;
}

function setupConnectionResultHtml() {
  const result = state.setupWizard.connectionTest;
  if (!result) return `<p class="setup-test-result" role="status">${escapeHtml(t("setup.test_not_run"))}</p>`;
  return `<p class="setup-test-result ${result.ok ? "success" : "failure"}" role="status">${escapeHtml(result.message)}</p>`;
}

function renderSetupCredentialsStep() {
  const telnyx = state.setupWizard.provider === "telnyx";
  const fields = telnyx
    ? [
        setupSettingFieldHtml({ key: "telnyx.api_key", labelKey: "setup.telnyx_api_key", requirement: "required", type: "secret" }),
        setupSettingFieldHtml({ key: "telnyx.public_key", labelKey: "setup.telnyx_public_key", requirement: "incoming", type: "secret" }),
      ]
    : [
        setupSettingFieldHtml({ key: "twilio.account_sid", labelKey: "setup.twilio_account_sid", requirement: "required" }),
        setupSettingFieldHtml({ key: "twilio.auth_token", labelKey: "setup.twilio_auth_token", requirement: "required", type: "secret" }),
      ];
  return `
    <section class="setup-card">
      ${setupCardHeader("setup.credentials_card", "required")}
      <div class="setup-field-grid">${fields.join("")}</div>
    </section>
    <section class="setup-card setup-test-card">
      ${setupCardHeader("setup.test_title", "optional")}
      <p>${escapeHtml(t("setup.test_help"))}</p>
      <div class="setup-test-actions">
        <button class="small-button" type="button" data-setup-action="test-provider">${escapeHtml(state.setupWizard.busy ? t("setup.testing") : t("setup.test"))}</button>
        ${setupConnectionResultHtml()}
      </div>
    </section>`;
}

function activeSetupIdentities() {
  return (state.bootstrap?.identities || []).filter((identity) => identity.is_active);
}

function setupWebhookUrl() {
  const path = state.setupWizard.provider === "twilio" ? "/api/twilio/webhook" : "/api/telnyx/webhook";
  try {
    return new URL(path, window.location.href).href;
  } catch (_error) {
    return path;
  }
}

function renderSetupSenderStep() {
  const identities = activeSetupIdentities();
  const senderFieldRequirement = identities.length ? "optional" : "required";
  const identityStatus = identities.length
    ? t("setup.sender_existing", { count: identities.length })
    : t("setup.sender_none");
  return `
    <section class="setup-card">
      ${setupCardHeader("setup.sender_card", "required")}
      <p class="setup-identity-status ${identities.length ? "success" : ""}">${escapeHtml(identityStatus)}</p>
      ${identities.length ? `<ul class="setup-existing-identities">${identities.map((identity) => `<li><strong>${escapeHtml(identity.label)}</strong><span>${escapeHtml(phoneDisplay(identity.phone_number))}</span></li>`).join("")}</ul>` : ""}
      <div class="setup-field-grid">
        <label class="setup-field" for="setupSenderPhone">
          <span class="setup-field-label"><strong>${escapeHtml(t("setup.sender_phone"))}</strong>${setupRequirement(senderFieldRequirement)}</span>
          <input id="setupSenderPhone" data-setup-sender-phone type="tel" inputmode="tel" autocomplete="tel" value="${escapeHtml(state.setupWizard.senderPhone)}" placeholder="+15551234567" />
        </label>
        <label class="setup-field" for="setupSenderLabel">
          <span class="setup-field-label"><strong>${escapeHtml(t("setup.sender_label"))}</strong>${setupRequirement("optional")}</span>
          <input id="setupSenderLabel" data-setup-sender-label type="text" autocomplete="off" value="${escapeHtml(state.setupWizard.senderLabel)}" />
        </label>
        <label class="setup-field" for="setupSenderProvider">
          <span class="setup-field-label"><strong>${escapeHtml(t("setup.sender_provider"))}</strong>${setupRequirement(senderFieldRequirement)}</span>
          <select id="setupSenderProvider" data-setup-sender-provider>
            <option value="${escapeHtml(state.setupWizard.provider)}">${state.setupWizard.provider === "twilio" ? "Twilio" : "Telnyx"}</option>
          </select>
        </label>
        <div class="setup-field setup-add-number-field">
          <span class="setup-field-label"><strong>${escapeHtml(t("setup.add_number"))}</strong>${setupRequirement("optional")}</span>
          <button class="small-button" type="button" data-setup-action="add-number">${escapeHtml(t("setup.add_number"))}</button>
        </div>
      </div>
    </section>
    <section class="setup-card setup-webhook-card">
      ${setupCardHeader("setup.webhook_title", "incoming")}
      <p>${escapeHtml(t("setup.webhook_help"))}</p>
      <div class="setup-field setup-webhook-field">
        <span class="setup-field-label"><strong>${escapeHtml(t("setup.webhook_url"))}</strong>${setupRequirement("incoming")}</span>
        <div class="setup-copy-row">
          <input type="url" readonly value="${escapeHtml(setupWebhookUrl())}" aria-label="${escapeHtml(t("setup.webhook_url"))}" />
          <button class="small-button" type="button" data-setup-action="copy-webhook">${escapeHtml(t("setup.copy"))}</button>
        </div>
      </div>
    </section>`;
}

function renderSetupContactsFields() {
  const provider = String(setupDraftValue("contacts.provider", "none"));
  const fields = [
    setupSettingFieldHtml({
      key: "contacts.provider",
      labelKey: "setup.contacts_provider",
      requirement: "optional",
      type: "select",
      options: [
        { value: "none", labelKey: "setup.contacts_none" },
        { value: "fastmail", label: "Fastmail" },
        { value: "google", label: "Google" },
      ],
    }),
  ];
  if (provider === "fastmail") {
    fields.push(setupSettingFieldHtml({ key: "fastmail.api_token", labelKey: "setup.fastmail_token", requirement: "required", type: "secret" }));
  }
  if (provider === "google") {
    fields.push(
      setupSettingFieldHtml({ key: "google.client_id", labelKey: "setup.google_client_id", requirement: "required" }),
      setupSettingFieldHtml({ key: "google.client_secret", labelKey: "setup.google_client_secret", requirement: "required", type: "secret" }),
      setupSettingFieldHtml({ key: "google.refresh_token", labelKey: "setup.google_refresh_token", requirement: "required", type: "secret" }),
    );
  }
  fields.push(setupSettingFieldHtml({ key: "contacts.autosync", labelKey: "setup.contacts_autosync", requirement: "optional", type: "bool" }));
  return fields.join("");
}

function renderSetupAppsStep() {
  const ntfyEnabled = valueIsTruthy(setupDraftValue("notifications.ntfy_enabled", false));
  const revaiEnabled = setupDraftValue("transcription.voicemail_provider", "provider") === "revai";
  return `
    <section class="setup-card">
      ${setupCardHeader("setup.contacts_title", "optional")}
      <p>${escapeHtml(t("setup.contacts_help"))}</p>
      <div class="setup-field-grid">${renderSetupContactsFields()}</div>
    </section>
    <section class="setup-card">
      ${setupCardHeader("setup.ntfy_title", "optional")}
      <p>${escapeHtml(t("setup.ntfy_help"))}</p>
      <div class="setup-field-grid">
        ${setupSettingFieldHtml({ key: "notifications.ntfy_enabled", labelKey: "setup.ntfy_enable", requirement: "optional", type: "bool" })}
        ${ntfyEnabled ? setupSettingFieldHtml({ key: "notifications.ntfy_endpoint", labelKey: "setup.ntfy_endpoint", requirement: "required", type: "url", placeholder: "https://ntfy.example.com/texts" }) : ""}
      </div>
    </section>
    <section class="setup-card">
      ${setupCardHeader("setup.revai_title", "optional")}
      <p>${escapeHtml(t("setup.revai_help"))}</p>
      <div class="setup-field-grid">
        <label class="setup-field setup-toggle-field" for="setupRevaiEnabled">
          <span><span class="setup-field-label"><strong>${escapeHtml(t("setup.revai_enable"))}</strong>${setupRequirement("optional")}</span></span>
          <input id="setupRevaiEnabled" data-setup-revai-toggle type="checkbox" ${revaiEnabled ? "checked" : ""} />
        </label>
        ${revaiEnabled ? setupSettingFieldHtml({ key: "revai.access_token", labelKey: "setup.revai_token", requirement: "required", type: "secret" }) : ""}
        ${revaiEnabled ? setupSettingFieldHtml({ key: "revai.api_base", labelKey: "setup.revai_api_base", requirement: "optional", type: "url" }) : ""}
      </div>
    </section>`;
}

function setupProviderCredentialsReady() {
  return state.setupWizard.provider === "twilio"
    ? setupSettingConfigured("twilio.account_sid") && setupSettingConfigured("twilio.auth_token")
    : setupSettingConfigured("telnyx.api_key");
}

function setupIncomingCredentialsReady() {
  return state.setupWizard.provider === "twilio"
    ? setupSettingConfigured("twilio.auth_token")
    : setupSettingConfigured("telnyx.public_key");
}

function setupEnabledAppsLabel() {
  const names = [];
  const contactProvider = String(setupDraftValue("contacts.provider", "none"));
  if (contactProvider === "fastmail") names.push("Fastmail");
  if (contactProvider === "google") names.push("Google");
  if (valueIsTruthy(setupDraftValue("notifications.ntfy_enabled", false))) names.push("ntfy");
  if (setupDraftValue("transcription.voicemail_provider", "provider") === "revai") names.push("Rev.ai");
  return names.join(", ") || t("setup.no_optional_apps");
}

function setupReviewCard(titleKey, requirement, ready, detail, statusKey = null) {
  return `
    <article class="setup-review-card ${ready ? "ready" : "warning"}">
      ${setupCardHeader(titleKey, requirement)}
      <strong class="setup-review-status">${escapeHtml(t(statusKey || (ready ? "setup.ready" : "setup.needs_attention")))}</strong>
      <p>${escapeHtml(detail)}</p>
    </article>`;
}

function renderSetupReviewStep() {
  const providerReady = Boolean(state.setupWizard.provider);
  const credentialsReady = setupProviderCredentialsReady();
  const senderReady = activeSetupIdentities().length > 0;
  const incomingReady = setupIncomingCredentialsReady();
  const test = state.setupWizard.connectionTest;
  const credentialsStatusReady = credentialsReady && test?.ok !== false;
  const credentialsDetail = test ? test.message : credentialsReady ? t("setup.saved_not_tested") : t("setup.credentials_required");
  return `
    <div class="setup-review-grid">
      ${setupReviewCard("setup.review_provider", "required", providerReady, state.setupWizard.provider === "twilio" ? "Twilio" : "Telnyx")}
      ${setupReviewCard("setup.review_credentials", "required", credentialsStatusReady, credentialsDetail)}
      ${setupReviewCard("setup.review_sender", "required", senderReady, senderReady ? t("setup.sender_existing", { count: activeSetupIdentities().length }) : t("setup.sender_required"))}
      ${setupReviewCard("setup.review_webhook", "incoming", false, incomingReady ? t("setup.incoming_manual") : t("setup.incoming_missing"), "setup.manual_step")}
      ${setupReviewCard("setup.review_apps", "optional", true, setupEnabledAppsLabel())}
    </div>
    <section class="setup-card setup-finish-card">
      ${setupCardHeader("setup.finish", "required")}
      <p>${escapeHtml(t("setup.finish_note"))}</p>
    </section>`;
}

function captureSetupWizardDraft() {
  if (!isSetupWizardOpen()) return;
  els.setupWizardContent.querySelectorAll("[data-setup-setting-key]").forEach((input) => {
    const key = input.dataset.setupSettingKey;
    state.setupWizard.draftSettings[key] = input.dataset.setupSettingType === "bool" ? input.checked : input.value;
  });
  const provider = els.setupWizardContent.querySelector("[data-setup-provider]:checked")?.value;
  if (provider) state.setupWizard.provider = provider;
  const revai = els.setupWizardContent.querySelector("[data-setup-revai-toggle]");
  if (revai) state.setupWizard.draftSettings["transcription.voicemail_provider"] = revai.checked ? "revai" : "provider";
  const senderPhone = els.setupWizardContent.querySelector("[data-setup-sender-phone]");
  const senderLabel = els.setupWizardContent.querySelector("[data-setup-sender-label]");
  const senderProvider = els.setupWizardContent.querySelector("[data-setup-sender-provider]");
  if (senderPhone) state.setupWizard.senderPhone = senderPhone.value;
  if (senderLabel) state.setupWizard.senderLabel = senderLabel.value;
  if (senderProvider) state.setupWizard.senderProvider = senderProvider.value;
}

function showSetupWizardError(message = "", target = null) {
  state.setupWizard.error = String(message || "");
  if (els.setupWizardError) els.setupWizardError.textContent = state.setupWizard.error;
  els.setupWizardContent?.querySelectorAll("[aria-invalid='true']").forEach((input) => {
    input.removeAttribute("aria-invalid");
    if (input.getAttribute("aria-describedby") === "setupWizardError") input.removeAttribute("aria-describedby");
  });
  if (target) {
    target.setAttribute("aria-invalid", "true");
    target.setAttribute("aria-describedby", "setupWizardError");
    target.focus({ preventScroll: false });
  }
}

function renderSetupWizard({ focusHeading = false } = {}) {
  if (!isSetupWizardOpen()) return;
  const step = setupWizardStep();
  els.setupWizardStepLabel.textContent = t("setup.step_count", {
    current: state.setupWizard.stepIndex + 1,
    total: SETUP_WIZARD_STEPS.length,
  });
  els.setupWizardProgress.innerHTML = SETUP_WIZARD_STEPS.map((item, index) => `
    <li class="${index < state.setupWizard.stepIndex ? "complete" : index === state.setupWizard.stepIndex ? "active" : ""}" data-setup-step="${escapeHtml(item.id)}" ${index === state.setupWizard.stepIndex ? 'aria-current="step"' : ""}>
      <span class="setup-progress-number">${index + 1}</span>
      <span>${escapeHtml(t(item.labelKey))}</span>
    </li>`).join("");
  els.setupWizardHeading.textContent = t(step.titleKey);
  els.setupWizardLead.textContent = t(step.leadKey);
  if (step.id === "provider") els.setupWizardContent.innerHTML = renderSetupProviderStep();
  if (step.id === "credentials") els.setupWizardContent.innerHTML = renderSetupCredentialsStep();
  if (step.id === "sender") els.setupWizardContent.innerHTML = renderSetupSenderStep();
  if (step.id === "apps") els.setupWizardContent.innerHTML = renderSetupAppsStep();
  if (step.id === "review") els.setupWizardContent.innerHTML = renderSetupReviewStep();
  els.setupWizardError.textContent = state.setupWizard.error || "";
  els.setupWizardBack.disabled = state.setupWizard.busy || state.setupWizard.stepIndex === 0;
  els.setupWizardSkip.disabled = state.setupWizard.busy;
  els.setupWizardClose.disabled = state.setupWizard.busy;
  els.setupWizardNext.disabled = state.setupWizard.busy;
  els.setupWizardNext.textContent = step.id === "review" ? t("setup.finish") : t("setup.next");
  if (state.setupWizard.busy) {
    els.setupWizardCard.setAttribute("aria-busy", "true");
  } else {
    els.setupWizardCard.removeAttribute("aria-busy");
  }
  els.setupWizardContent.querySelectorAll("input, select, button").forEach((control) => {
    if (state.setupWizard.busy) control.disabled = true;
  });
  if (focusHeading) requestAnimationFrame(() => els.setupWizardHeading?.focus({ preventScroll: true }));
}

function initializeSetupWizardDraft(settings) {
  const draftSettings = {};
  (settings?.sections || []).forEach((section) => {
    (section.fields || []).forEach((field) => {
      if (field.secret) return;
      draftSettings[field.key] = field.type === "bool" ? valueIsTruthy(field.value) : field.value ?? "";
    });
  });
  const configuredProvider = String(draftSettings["messaging.provider"] || state.bootstrap?.messaging_provider || "telnyx");
  state.setupWizard.settings = settings;
  state.setupWizard.draftSettings = draftSettings;
  state.setupWizard.provider = ["telnyx", "twilio"].includes(configuredProvider) ? configuredProvider : "telnyx";
  state.setupWizard.senderProvider = state.setupWizard.provider;
  const contactsProvider = String(draftSettings["contacts.provider"] || "none");
  if (contactsProvider === "auto") {
    state.setupWizard.draftSettings["contacts.provider"] = ["fastmail", "google"].includes(state.bootstrap?.contacts_provider)
      ? state.bootstrap.contacts_provider
      : "none";
  }
}

async function openSetupWizard({ automatic = false, initialConversationId = null, restoreFocus = null } = {}) {
  if (isLimitedUser() || !els.setupWizardModal) return false;
  if (isSetupWizardOpen()) return true;
  const focusOrigin = restoreFocus || document.activeElement || els.settingsButton;
  try {
    const settings = await api("/api/settings");
    initializeSetupWizardDraft(settings);
    state.setupWizard.open = true;
    state.setupWizard.automatic = Boolean(automatic);
    state.setupWizard.busy = false;
    state.setupWizard.stepIndex = 0;
    state.setupWizard.connectionTest = null;
    state.setupWizard.senderPhone = "";
    state.setupWizard.senderLabel = "";
    state.setupWizard.error = "";
    state.setupWizard.restoreFocus = focusOrigin;
    state.setupWizard.initialViewPending = Boolean(automatic);
    state.setupWizard.initialConversationId = initialConversationId;
    els.setupWizardModal.classList.remove("hidden");
    document.body.classList.add("setup-wizard-open");
    els.appShell?.toggleAttribute("inert", true);
    syncNativePullRefreshEnabled();
    renderSetupWizard({ focusHeading: true });
    return true;
  } catch (error) {
    toast(error.message);
    requestAnimationFrame(() => focusOrigin?.isConnected && focusOrigin.focus({ preventScroll: true }));
    return false;
  }
}

async function resumeInitialViewAfterSetup(initialConversationId) {
  await initializeInitialView(initialConversationId, { afterSetup: true });
}

function closeSetupWizard({ restoreFocus = true } = {}) {
  if (!isSetupWizardOpen()) return;
  const initialViewPending = state.setupWizard.initialViewPending;
  const initialConversationId = state.setupWizard.initialConversationId;
  const focusTarget = state.setupWizard.restoreFocus;
  blurActiveElementWithin(els.setupWizardModal);
  els.setupWizardModal.classList.add("hidden");
  document.body.classList.remove("setup-wizard-open");
  els.appShell?.removeAttribute("inert");
  state.setupWizard.open = false;
  state.setupWizard.automatic = false;
  state.setupWizard.busy = false;
  state.setupWizard.settings = null;
  state.setupWizard.draftSettings = {};
  state.setupWizard.connectionTest = null;
  state.setupWizard.senderPhone = "";
  state.setupWizard.senderLabel = "";
  state.setupWizard.restoreFocus = null;
  state.setupWizard.initialViewPending = false;
  state.setupWizard.initialConversationId = null;
  syncNativePullRefreshEnabled();
  if (initialViewPending) {
    resumeInitialViewAfterSetup(initialConversationId).catch((error) => toast(error.message));
  } else if (restoreFocus) {
    requestAnimationFrame(() => (focusTarget?.isConnected ? focusTarget : els.settingsButton)?.focus({ preventScroll: true }));
  }
}

async function updateSetupWizardStatus(status) {
  const payload = await api("/api/setup/status", {
    method: "POST",
    body: JSON.stringify({ status }),
  });
  if (state.bootstrap) state.bootstrap.setup_wizard = payload.setup_wizard;
  return payload;
}

async function dismissSetupWizard() {
  if (state.setupWizard.busy) return;
  state.setupWizard.busy = true;
  state.setupWizard.error = "";
  renderSetupWizard();
  try {
    await updateSetupWizardStatus("dismissed");
    closeSetupWizard();
    toast(t("setup.dismissed"));
  } catch (error) {
    state.setupWizard.busy = false;
    showSetupWizardError(error.message);
    renderSetupWizard();
  }
}

async function requestSetupWizardClose() {
  if (state.setupWizard.automatic) {
    await dismissSetupWizard();
    return;
  }
  closeSetupWizard();
}

function captureSetupFieldValues(keys) {
  // The pre-busy draft is the canonical payload; do not recapture while an async step is in flight.
  const settings = {};
  keys.forEach((key) => {
    if (!setupDraftHas(key)) return;
    const field = setupSettingDefinition(key);
    const value = state.setupWizard.draftSettings[key];
    if (field?.secret && !String(value || "").trim()) return;
    if (field?.type === "bool" && valueIsTruthy(value) === valueIsTruthy(field.value)) return;
    if (field && !field.secret && field.type !== "bool" && String(value ?? "") === String(field.value ?? "")) return;
    settings[key] = value;
  });
  return settings;
}

async function saveSetupSettings(keys) {
  const settings = captureSetupFieldValues(keys);
  if (!Object.keys(settings).length) return state.setupWizard.settings;
  const payload = await api("/api/settings", {
    method: "POST",
    body: JSON.stringify({ settings, clear: [] }),
  });
  state.setupWizard.settings = payload;
  if (state.bootstrap) {
    state.bootstrap.settings = payload;
    if (Object.prototype.hasOwnProperty.call(settings, "messaging.provider")) {
      state.bootstrap.messaging_provider = settings["messaging.provider"];
    }
  }
  Object.keys(settings).forEach((key) => {
    if (setupSettingDefinition(key)?.secret) state.setupWizard.draftSettings[key] = "";
  });
  return payload;
}

function setupCredentialKeys() {
  return state.setupWizard.provider === "twilio"
    ? ["messaging.provider", "twilio.account_sid", "twilio.auth_token"]
    : ["messaging.provider", "telnyx.api_key", "telnyx.public_key"];
}

function firstSetupInputForKey(key) {
  return els.setupWizardContent?.querySelector(`[data-setup-setting-key="${CSS.escape(key)}"]`) || null;
}

function validateSetupCredentials() {
  captureSetupWizardDraft();
  const requiredKeys = state.setupWizard.provider === "twilio"
    ? ["twilio.account_sid", "twilio.auth_token"]
    : ["telnyx.api_key"];
  const missing = requiredKeys.find((key) => !setupSettingConfigured(key));
  if (!missing) return true;
  showSetupWizardError(t("setup.credentials_required"), firstSetupInputForKey(missing));
  return false;
}

async function testSetupProviderConnection() {
  captureSetupWizardDraft();
  const provider = state.setupWizard.provider;
  const body = { provider };
  if (provider === "telnyx") {
    const apiKey = String(setupDraftValue("telnyx.api_key", "")).trim();
    if (apiKey) body.api_key = apiKey;
  } else {
    const accountSid = String(setupDraftValue("twilio.account_sid", "")).trim();
    const authToken = String(setupDraftValue("twilio.auth_token", "")).trim();
    if (accountSid) body.account_sid = accountSid;
    if (authToken) body.auth_token = authToken;
  }
  state.setupWizard.busy = true;
  state.setupWizard.error = "";
  renderSetupWizard();
  try {
    const payload = await api("/api/setup/provider-test", {
      method: "POST",
      body: JSON.stringify(body),
    });
    state.setupWizard.connectionTest = { provider, ok: Boolean(payload.ok), message: payload.message || t("setup.ready") };
  } catch (error) {
    state.setupWizard.connectionTest = { provider, ok: false, message: error.message };
  } finally {
    state.setupWizard.busy = false;
    renderSetupWizard();
    requestAnimationFrame(() => els.setupWizardContent?.querySelector("[data-setup-action='test-provider']")?.focus());
  }
}

function validateSetupSenderNumber({ requireNew = false } = {}) {
  captureSetupWizardDraft();
  const phoneInput = els.setupWizardContent?.querySelector("[data-setup-sender-phone]");
  const rawPhone = state.setupWizard.senderPhone.trim();
  if (!rawPhone) {
    if (!requireNew && activeSetupIdentities().length > 0) return true;
    showSetupWizardError(t("setup.sender_required"), phoneInput);
    return false;
  }
  if (!isUsableDraftPhone(normalizeDraftPhone(rawPhone))) {
    showSetupWizardError(t("setup.sender_required"), phoneInput);
    return false;
  }
  return true;
}

async function createSetupIdentity() {
  captureSetupWizardDraft();
  const rawPhone = state.setupWizard.senderPhone.trim();
  if (!rawPhone) return activeSetupIdentities().length > 0;
  const normalized = normalizeDraftPhone(rawPhone);
  if (!isUsableDraftPhone(normalized)) {
    showSetupWizardError(t("setup.sender_required"), els.setupWizardContent.querySelector("[data-setup-sender-phone]"));
    return false;
  }
  const payload = await api("/api/identities", {
    method: "POST",
    body: JSON.stringify({
      phone_number: rawPhone,
      label: state.setupWizard.senderLabel,
      provider: state.setupWizard.senderProvider,
    }),
  });
  state.bootstrap = await api("/api/bootstrap");
  applyRuntimeSettings();
  renderBootstrap({ forceIdentities: true });
  state.setupWizard.senderPhone = "";
  state.setupWizard.senderLabel = "";
  toast(payload.identity ? t("setup.number_added") : t("identities.added"));
  return true;
}

async function addSetupSenderNumber() {
  if (state.setupWizard.busy || !validateSetupSenderNumber({ requireNew: true })) return;
  state.setupWizard.busy = true;
  state.setupWizard.error = "";
  renderSetupWizard();
  let failed = false;
  try {
    await createSetupIdentity();
  } catch (error) {
    failed = true;
    state.setupWizard.error = error.message;
  } finally {
    state.setupWizard.busy = false;
    renderSetupWizard({ focusHeading: failed });
    if (!failed) {
      requestAnimationFrame(() => els.setupWizardContent?.querySelector("[data-setup-sender-phone]")?.focus({ preventScroll: true }));
    }
  }
}

function setupAppsKeys() {
  const keys = [
    "contacts.provider",
    "contacts.autosync",
    "notifications.ntfy_enabled",
    "transcription.voicemail_provider",
  ];
  const contactsProvider = String(setupDraftValue("contacts.provider", "none"));
  if (contactsProvider === "fastmail") keys.push("fastmail.api_token");
  if (contactsProvider === "google") keys.push("google.client_id", "google.client_secret", "google.refresh_token");
  if (valueIsTruthy(setupDraftValue("notifications.ntfy_enabled", false))) keys.push("notifications.ntfy_endpoint");
  if (setupDraftValue("transcription.voicemail_provider", "provider") === "revai") {
    keys.push("revai.access_token", "revai.api_base");
  }
  return keys;
}

function validateSetupApps() {
  captureSetupWizardDraft();
  const contactsProvider = String(setupDraftValue("contacts.provider", "none"));
  let missing = "";
  if (contactsProvider === "fastmail" && !setupSettingConfigured("fastmail.api_token") && !state.bootstrap?.contact_providers?.fastmail) {
    missing = "fastmail.api_token";
  }
  if (contactsProvider === "google" && !state.bootstrap?.contact_providers?.google) {
    missing = ["google.client_id", "google.client_secret", "google.refresh_token"].find((key) => !setupSettingConfigured(key)) || "";
  }
  if (!missing && valueIsTruthy(setupDraftValue("notifications.ntfy_enabled", false)) && !String(setupDraftValue("notifications.ntfy_endpoint", "")).trim()) {
    missing = "notifications.ntfy_endpoint";
  }
  if (!missing && setupDraftValue("transcription.voicemail_provider", "provider") === "revai" && !setupSettingConfigured("revai.access_token")) {
    missing = "revai.access_token";
  }
  if (!missing) return true;
  showSetupWizardError(t("setup.app_credentials_required"), firstSetupInputForKey(missing));
  return false;
}

async function finishSetupWizard() {
  if (!setupProviderCredentialsReady()) {
    state.setupWizard.stepIndex = 1;
    state.setupWizard.error = t("setup.credentials_required");
    renderSetupWizard({ focusHeading: true });
    return;
  }
  if (!activeSetupIdentities().length) {
    state.setupWizard.stepIndex = 2;
    state.setupWizard.error = t("setup.sender_required");
    renderSetupWizard({ focusHeading: true });
    return;
  }
  state.setupWizard.busy = true;
  state.setupWizard.error = "";
  renderSetupWizard();
  try {
    await updateSetupWizardStatus("completed");
    closeSetupWizard();
    toast(t("setup.completed"));
  } catch (error) {
    state.setupWizard.busy = false;
    showSetupWizardError(error.message);
    renderSetupWizard();
  }
}

async function advanceSetupWizard() {
  if (state.setupWizard.busy) return;
  captureSetupWizardDraft();
  showSetupWizardError("");
  const step = setupWizardStep().id;
  if (step === "review") {
    await finishSetupWizard();
    return;
  }
  if (step === "credentials" && !validateSetupCredentials()) return;
  if (step === "sender" && !validateSetupSenderNumber()) return;
  if (step === "apps" && !validateSetupApps()) return;
  state.setupWizard.busy = true;
  renderSetupWizard();
  try {
    if (step === "provider") {
      if (!state.setupWizard.provider) throw new Error(t("setup.provider_required"));
      state.setupWizard.draftSettings["messaging.provider"] = state.setupWizard.provider;
      await saveSetupSettings(["messaging.provider"]);
      state.setupWizard.senderProvider = state.setupWizard.provider;
    }
    if (step === "credentials") {
      await saveSetupSettings(setupCredentialKeys());
    }
    if (step === "sender") {
      await createSetupIdentity();
    }
    if (step === "apps") {
      await saveSetupSettings(setupAppsKeys());
    }
    state.setupWizard.stepIndex += 1;
    state.setupWizard.error = "";
  } catch (error) {
    state.setupWizard.error = error.message;
  } finally {
    state.setupWizard.busy = false;
    renderSetupWizard({ focusHeading: true });
  }
}

function retreatSetupWizard() {
  if (state.setupWizard.busy || state.setupWizard.stepIndex <= 0) return;
  captureSetupWizardDraft();
  state.setupWizard.stepIndex -= 1;
  state.setupWizard.error = "";
  renderSetupWizard({ focusHeading: true });
}

function setupWizardFocusableElements() {
  return [...(els.setupWizardCard?.querySelectorAll("button, input, select, textarea, [href], [tabindex]:not([tabindex='-1'])") || [])]
    .filter((element) => !element.disabled && !element.hidden && element.getAttribute("aria-hidden") !== "true");
}

function trapSetupWizardFocus(event) {
  if (event.key !== "Tab" || !isSetupWizardOpen()) return false;
  const focusable = setupWizardFocusableElements();
  if (!focusable.length) {
    event.preventDefault();
    els.setupWizardHeading?.focus();
    return true;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const activeIsFocusable = focusable.includes(document.activeElement);
  if (event.shiftKey && (document.activeElement === first || !activeIsFocusable)) {
    event.preventDefault();
    last.focus();
    return true;
  }
  if (!event.shiftKey && (document.activeElement === last || !activeIsFocusable)) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}

async function maybeAutoOpenSetupWizard(initialConversationId = initialConversationIdFromLocation()) {
  if (isLimitedUser() || !state.bootstrap?.setup_wizard?.auto_open) return false;
  return openSetupWizard({ automatic: true, initialConversationId, restoreFocus: els.settingsButton });
}

function refocusSetupWizardControl(selector) {
  requestAnimationFrame(() => els.setupWizardContent?.querySelector(selector)?.focus({ preventScroll: true }));
}

function handleSetupWizardContentInput(event) {
  captureSetupWizardDraft();
  const key = event.target.closest("[data-setup-setting-key]")?.dataset.setupSettingKey || "";
  if (["telnyx.api_key", "twilio.account_sid", "twilio.auth_token"].includes(key)) {
    state.setupWizard.connectionTest = null;
    const result = els.setupWizardContent?.querySelector(".setup-test-result");
    if (result) {
      result.className = "setup-test-result";
      result.textContent = t("setup.test_not_run");
    }
  }
}

function handleSetupWizardContentChange(event) {
  const provider = event.target.closest("[data-setup-provider]");
  if (provider) {
    captureSetupWizardDraft();
    state.setupWizard.provider = provider.value;
    state.setupWizard.senderProvider = provider.value;
    state.setupWizard.draftSettings["messaging.provider"] = provider.value;
    state.setupWizard.connectionTest = null;
    state.setupWizard.error = "";
    renderSetupWizard();
    refocusSetupWizardControl(`[data-setup-provider][value="${provider.value}"]`);
    return;
  }
  const setting = event.target.closest("[data-setup-setting-key]");
  const revaiToggle = event.target.closest("[data-setup-revai-toggle]");
  captureSetupWizardDraft();
  if (setting && ["contacts.provider", "notifications.ntfy_enabled"].includes(setting.dataset.setupSettingKey)) {
    if (setting.dataset.setupSettingKey === "contacts.provider") {
      const contactsProvider = String(setupDraftValue("contacts.provider", "none"));
      if (contactsProvider !== "fastmail") delete state.setupWizard.draftSettings["fastmail.api_token"];
      if (contactsProvider !== "google") {
        delete state.setupWizard.draftSettings["google.client_secret"];
        delete state.setupWizard.draftSettings["google.refresh_token"];
      }
    }
    state.setupWizard.error = "";
    renderSetupWizard();
    refocusSetupWizardControl(`[data-setup-setting-key="${setting.dataset.setupSettingKey}"]`);
  } else if (revaiToggle) {
    if (!revaiToggle.checked) delete state.setupWizard.draftSettings["revai.access_token"];
    state.setupWizard.error = "";
    renderSetupWizard();
    refocusSetupWizardControl("[data-setup-revai-toggle]");
  }
}

async function copySetupWebhook() {
  const value = setupWebhookUrl();
  try {
    await navigator.clipboard.writeText(value);
    toast(t("security.copied"));
  } catch (_error) {
    toast(value);
  }
}

function handleSetupWizardContentClick(event) {
  const action = event.target.closest("[data-setup-action]")?.dataset.setupAction;
  if (!action) return;
  if (action === "test-provider") {
    testSetupProviderConnection().catch((error) => showSetupWizardError(error.message));
  } else if (action === "add-number") {
    addSetupSenderNumber().catch((error) => showSetupWizardError(error.message));
  } else if (action === "copy-webhook") {
    copySetupWebhook().catch((error) => toast(error.message));
  }
}

async function initializeInitialView(initialConversationId, { afterSetup = false } = {}) {
  if (initialConversationId) {
    await openConversation(initialConversationId, { updateHistory: false });
    clearInitialConversationUrl(initialConversationId);
  } else if (isDesktopLayout() && state.conversations[0]) {
    await openConversation(state.conversations[0].id);
  } else if (!state.conversations[0]) {
    startNewConversation({ focusRecipient: !(afterSetup && !isDesktopLayout()) });
  } else {
    setMobileThreadOpen(false);
  }
}

function limitedUserPayload(card, { creating = false } = {}) {
  return {
    username: card.querySelector(".limited-user-username")?.value || "",
    password: card.querySelector(".limited-user-password")?.value || "",
    identity_id: Number(card.querySelector(".limited-user-identity")?.value || 0),
    ...(creating
      ? {}
      : { is_active: Boolean(card.querySelector(".limited-user-enabled")?.checked) }),
  };
}

async function refreshLimitedUsersSettings() {
  const payload = await api("/api/users");
  state.limitedUsers = payload.users || [];
  if (state.bootstrap && !isLimitedUser()) {
    state.bootstrap.limited_assignments = state.limitedUsers.map((user) => ({
      user_id: user.id,
      username: user.username,
      identity_id: user.identity_id,
      phone_number: user.phone_number,
      is_active: Boolean(user.is_active),
    }));
    renderBootstrap();
    renderConversationsPreservingScroll();
    renderMessages(state.messages, "preserve");
  }
  renderSettings(state.bootstrap?.settings);
}

async function handleLimitedUserAction(button) {
  const action = button.dataset.limitedUserAction;
  const card = button.closest(".limited-user-card");
  if (!card) return;
  const userId = Number(card.dataset.limitedUserId || 0);
  if (action === "remove" && !window.confirm(t("users.remove_confirm"))) return;
  card.querySelectorAll("input, select, button").forEach((control) => {
    control.disabled = true;
  });
  try {
    if (action === "create") {
      await api("/api/users", {
        method: "POST",
        body: JSON.stringify(limitedUserPayload(card, { creating: true })),
      });
      toast(t("users.added"));
    } else if (action === "save") {
      await api(`/api/users/${userId}`, {
        method: "PUT",
        body: JSON.stringify(limitedUserPayload(card)),
      });
      toast(t("users.saved"));
    } else if (action === "remove") {
      await api(`/api/users/${userId}/delete`, { method: "POST", body: "{}" });
      toast(t("users.removed"));
    }
    await refreshLimitedUsersSettings();
  } catch (error) {
    toast(error.message);
    card.querySelectorAll("input, select, button").forEach((control) => {
      control.disabled = false;
    });
  }
}

async function saveLimitedPreferences() {
  const themeFamily = els.settingsSections.querySelector('[data-preference-key="theme_family"]')?.value || "switchboard";
  const themeMode = els.settingsSections.querySelector('[data-preference-key="theme_mode"]')?.value || "light";
  const markReadOnOpen = els.settingsSections.querySelector('[data-preference-key="mark_read_on_open"]')?.checked ?? true;
  const preferences = await api("/api/preferences", {
    method: "POST",
    body: JSON.stringify({ theme_family: themeFamily, theme_mode: themeMode, mark_read_on_open: markReadOnOpen }),
  });
  state.bootstrap.preferences = preferences;
  state.bootstrap.mark_read_on_open = preferences.mark_read_on_open !== false;
  applyTheme(preferences.theme_family, { mode: preferences.theme_mode });
  return preferences;
}

function downloadDatabase() {
  window.location.href = "/api/database/download";
}

async function signOut() {
  try {
    await api("/api/auth/logout", { method: "POST" });
  } finally {
    window.location.href = "/login";
  }
}

function accountPayload() {
  return {
    username: els.securitySettings?.querySelector(".account-username")?.value || "",
    password: els.securitySettings?.querySelector(".account-current-password")?.value || "",
    new_password: els.securitySettings?.querySelector(".account-new-password")?.value || "",
    confirm_password: els.securitySettings?.querySelector(".account-confirm-password")?.value || "",
  };
}

async function saveAccountSettings() {
  const controls = els.securitySettings?.querySelectorAll(".account-card input, .account-card button") || [];
  controls.forEach((control) => {
    control.disabled = true;
  });
  try {
    const payload = await api("/api/auth/account", {
      method: "POST",
      body: JSON.stringify(accountPayload()),
    });
    state.twoFactor = { ...(state.twoFactor || {}), ...(payload.auth || {}) };
    renderTwoFactorSettings();
    toast(t("security.account_saved"));
  } catch (error) {
    toast(error.message);
  } finally {
    controls.forEach((control) => {
      control.disabled = false;
    });
  }
}

function twoFactorPassword() {
  return els.securitySettings?.querySelector(".two-factor-current-password")?.value || "";
}

function twoFactorCurrentCode() {
  return els.securitySettings?.querySelector(".two-factor-current-code")?.value || "";
}

function setTwoFactorBusy(busy) {
  els.securitySettings?.querySelectorAll("input, textarea, button").forEach((control) => {
    control.disabled = busy;
  });
}

async function refreshTwoFactorStatus() {
  state.twoFactor = await api("/api/auth/2fa");
  renderTwoFactorSettings();
}

async function startTwoFactorSetup() {
  const password = twoFactorPassword();
  setTwoFactorBusy(true);
  try {
    const payload = await api("/api/auth/2fa/setup", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    state.twoFactor = payload.status;
    state.twoFactorSetup = payload.setup;
    state.twoFactorBackupCodes = [];
    renderTwoFactorSettings();
    els.securitySettings?.querySelector(".two-factor-setup-code")?.focus();
  } catch (error) {
    toast(error.message);
  } finally {
    setTwoFactorBusy(false);
  }
}

async function enableTwoFactor() {
  const code = els.securitySettings?.querySelector(".two-factor-setup-code")?.value || "";
  setTwoFactorBusy(true);
  try {
    const payload = await api("/api/auth/2fa/enable", {
      method: "POST",
      body: JSON.stringify({ setup_token: state.twoFactorSetup?.setup_token || "", code }),
    });
    state.twoFactor = payload.status;
    state.twoFactorSetup = null;
    state.twoFactorBackupCodes = [];
    renderTwoFactorSettings();
    toast(t("security.enabled_toast"));
  } catch (error) {
    toast(error.message);
  } finally {
    setTwoFactorBusy(false);
  }
}

async function regenerateBackupCodes() {
  const password = twoFactorPassword();
  setTwoFactorBusy(true);
  try {
    const payload = await api("/api/auth/2fa/backup-codes", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    state.twoFactor = payload.status;
    state.twoFactorSetup = null;
    state.twoFactorBackupCodes = payload.backup_codes || [];
    renderTwoFactorSettings();
    toast(t("security.backup_regenerated"));
  } catch (error) {
    toast(error.message);
  } finally {
    setTwoFactorBusy(false);
  }
}

async function disableTwoFactor() {
  if (!confirm(t("security.disable_confirm"))) return;
  const password = twoFactorPassword();
  const secondFactor = twoFactorCurrentCode();
  setTwoFactorBusy(true);
  try {
    const payload = await api("/api/auth/2fa/disable", {
      method: "POST",
      body: JSON.stringify({ password, second_factor: secondFactor }),
    });
    state.twoFactor = payload.status;
    state.twoFactorSetup = null;
    state.twoFactorBackupCodes = [];
    renderTwoFactorSettings();
    toast(t("security.disabled_toast"));
  } catch (error) {
    toast(error.message);
  } finally {
    setTwoFactorBusy(false);
  }
}

async function copyTwoFactorValue(value) {
  try {
    await navigator.clipboard.writeText(value);
    toast(t("security.copied"));
  } catch {
    toast(value);
  }
}

async function handleTwoFactorAction(action) {
  if (action === "setup") await startTwoFactorSetup();
  if (action === "enable") await enableTwoFactor();
  if (action === "backup-codes") await regenerateBackupCodes();
  if (action === "disable") await disableTwoFactor();
  if (action === "cancel-setup") {
    state.twoFactorSetup = null;
    await refreshTwoFactorStatus();
  }
}

async function handleAccountAction(action) {
  if (action === "save") await saveAccountSettings();
}

function statsLabel(key) {
  const normalized = String(key || "").toLowerCase();
  const i18nKey = `stats.${normalized}`;
  if (I18N.en[i18nKey]) return t(i18nKey);
  if (I18N.en[`status.${normalized}`]) return t(`status.${normalized}`);
  return normalized.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function validStatsPeriod(value) {
  const normalized = String(value || "all");
  return STATS_PERIOD_OPTIONS.some((option) => option.value === normalized) ? normalized : "all";
}

function renderStatsPeriodOptions() {
  if (!els.statsPeriod) return;
  const current = validStatsPeriod(els.statsPeriod.value || localStorage.getItem(STATS_PERIOD_KEY));
  els.statsPeriod.innerHTML = STATS_PERIOD_OPTIONS.map(
    (option) => `<option value="${escapeHtml(option.value)}">${escapeHtml(t(option.labelKey))}</option>`,
  ).join("");
  els.statsPeriod.value = current;
}

function currentStatsPeriod() {
  return validStatsPeriod(els.statsPeriod?.value || localStorage.getItem(STATS_PERIOD_KEY));
}

async function loadStats() {
  const period = currentStatsPeriod();
  localStorage.setItem(STATS_PERIOD_KEY, period);
  els.statsBody.innerHTML = `<div class="empty-state">${escapeHtml(t("stats.loading"))}</div>`;
  try {
    renderStats(await api(`/api/stats?period=${encodeURIComponent(period)}`));
  } catch (error) {
    toast(error.message);
  }
}

function renderStatsList(items = []) {
  if (!items.length) return `<div class="empty-state">${escapeHtml(t("stats.empty"))}</div>`;
  return items
    .map(
      ([label, value]) => `
        <div class="stat-detail">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value ?? 0)}</strong>
        </div>`,
    )
    .join("");
}

function statsCount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function statsChartBucketParts(bucket, bucketType = "day") {
  const value = String(bucket || "");
  let match = null;
  if (bucketType === "hour") {
    match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2})$/);
    if (match) {
      return {
        year: Number(match[1]),
        month: Number(match[2]),
        day: Number(match[3]),
        hour: Number(match[4]),
        minute: 0,
      };
    }
  } else if (bucketType === "month") {
    match = value.match(/^(\d{4})-(\d{2})$/);
    if (match) {
      return { year: Number(match[1]), month: Number(match[2]), day: 1, hour: 12, minute: 0 };
    }
  } else {
    match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      return {
        year: Number(match[1]),
        month: Number(match[2]),
        day: Number(match[3]),
        hour: 12,
        minute: 0,
      };
    }
  }
  return null;
}

function statsBucketYear(bucket, bucketType = "day") {
  return statsChartBucketParts(bucket, bucketType)?.year || "";
}

function statsBucketUnitLabel(bucketType = "day") {
  return t(`stats.bucket_${bucketType}`) || bucketType;
}

function formatStatsChartBucket(bucket, bucketType = "day", full = false, optionsOverride = {}) {
  const value = String(bucket || "");
  const includeYear = Boolean(full || optionsOverride.includeYear);
  const dateParts = statsChartBucketParts(bucket, bucketType);
  if (!dateParts) return value;
  let options = { month: "short", day: "numeric", timeZone: "UTC" };
  if (bucketType === "hour") {
    options = {
      ...(full ? { month: "short", day: "numeric" } : {}),
      ...(includeYear && full ? { year: "numeric" } : {}),
      hour: "numeric",
      hour12: state.language === "en",
      timeZone: "UTC",
    };
  } else if (bucketType === "month") {
    options = { month: "short", ...(includeYear ? { year: "numeric" } : {}), timeZone: "UTC" };
  } else {
    options = { ...(full ? { weekday: "short" } : {}), ...(includeYear ? { year: "numeric" } : {}), month: "short", day: "numeric", timeZone: "UTC" };
  }
  return dateTimeFormatter(options).format(dateForDisplay(dateParts));
}

function normalizeStatsTimeline(payload) {
  if (payload?.timeline?.points?.length) {
    return {
      bucket: payload.timeline.bucket || "day",
      points: payload.timeline.points,
    };
  }
  const points = (payload?.recent_days || [])
    .filter((item) => item?.day)
    .map((item) => ({
      bucket: item.day,
      count: item.count,
      inbound: item.inbound,
      outbound: item.outbound,
    }))
    .reverse();
  return { bucket: "day", points };
}

function renderStatsTimelineChart(timeline = {}) {
  const bucketType = timeline.bucket || "day";
  const chartPoints = (timeline.points || [])
    .filter((item) => item?.bucket)
    .map((item) => ({
      bucket: item.bucket,
      count: Math.max(0, statsCount(item.count)),
      inbound: Math.max(0, statsCount(item.inbound)),
      outbound: Math.max(0, statsCount(item.outbound)),
    }));
  if (!chartPoints.length) return `<div class="empty-state">${escapeHtml(t("stats.empty"))}</div>`;

  const years = chartPoints.map((item) => statsBucketYear(item.bucket, bucketType)).filter(Boolean);
  const spansYears = new Set(years).size > 1;
  const height = spansYears ? 280 : 250;
  const padLeft = 46;
  const padRight = 22;
  const padTop = 22;
  const padBottom = spansYears ? 64 : 44;
  const pointSpacing = bucketType === "month" ? 24 : bucketType === "hour" ? 36 : 30;
  const width = Math.max(820, padLeft + padRight + Math.max(1, chartPoints.length - 1) * pointSpacing);
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const plotBottom = height - padBottom;
  const maxCount = Math.max(1, ...chartPoints.map((item) => item.count));
  const totalCount = chartPoints.reduce((sum, item) => sum + item.count, 0);
  const dateRange = `${formatStatsChartBucket(chartPoints[0].bucket, bucketType, true)} - ${formatStatsChartBucket(
    chartPoints[chartPoints.length - 1].bucket,
    bucketType,
    true,
  )}`;
  const coordinates = chartPoints.map((item, index) => {
    const x = chartPoints.length === 1 ? padLeft + plotWidth / 2 : padLeft + (index / (chartPoints.length - 1)) * plotWidth;
    const y = padTop + (1 - item.count / maxCount) * plotHeight;
    return { ...item, x, y };
  });
  const linePoints = coordinates.map((item) => `${item.x.toFixed(2)},${item.y.toFixed(2)}`).join(" ");
  const labelEvery = Math.max(1, Math.ceil(chartPoints.length / (spansYears ? 12 : 6)));
  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((ratio) => {
      const y = padTop + (1 - ratio) * plotHeight;
      const value = Math.round(maxCount * ratio);
      return `
        <line class="stats-chart-grid-line" x1="${padLeft}" y1="${y.toFixed(2)}" x2="${width - padRight}" y2="${y.toFixed(2)}"></line>
        <text class="stats-chart-y-label" x="${padLeft - 10}" y="${(y + 4).toFixed(2)}">${escapeHtml(value)}</text>`;
    })
    .join("");
  const axisTitles = `
    <text class="stats-chart-axis-title stats-chart-y-title" x="${padLeft}" y="17">${escapeHtml(t("stats.texts"))}</text>
    <text class="stats-chart-axis-title stats-chart-x-title" x="${(padLeft + plotWidth / 2).toFixed(2)}" y="${
      spansYears ? height - 48 : height - 30
    }">${escapeHtml(statsBucketUnitLabel(bucketType))}</text>`;
  const yearGuides = spansYears
    ? (() => {
        const labels = [];
        const separators = [];
        let groupStart = 0;
        const addYearLabel = (startIndex, endIndex) => {
          const year = statsBucketYear(coordinates[startIndex]?.bucket, bucketType);
          if (!year) return;
          const left =
            startIndex === 0 ? padLeft : (coordinates[startIndex - 1].x + coordinates[startIndex].x) / 2;
          const right =
            endIndex === coordinates.length - 1
              ? width - padRight
              : (coordinates[endIndex].x + coordinates[endIndex + 1].x) / 2;
          labels.push(`
            <text class="stats-chart-year-label" x="${((left + right) / 2).toFixed(2)}" y="${height - 10}">
              ${escapeHtml(year)}
            </text>`);
        };
        for (let index = 1; index < coordinates.length; index += 1) {
          const previousYear = statsBucketYear(coordinates[index - 1].bucket, bucketType);
          const currentYear = statsBucketYear(coordinates[index].bucket, bucketType);
          if (!previousYear || previousYear === currentYear) continue;
          const x = (coordinates[index - 1].x + coordinates[index].x) / 2;
          separators.push(
            `<line class="stats-chart-year-line" x1="${x.toFixed(2)}" y1="${padTop}" x2="${x.toFixed(2)}" y2="${plotBottom}"></line>`,
          );
          addYearLabel(groupStart, index - 1);
          groupStart = index;
        }
        addYearLabel(groupStart, coordinates.length - 1);
        return separators.join("") + labels.join("");
      })()
    : "";
  const axisLabels = coordinates
    .map((item, index) => {
      if (index !== 0 && index !== coordinates.length - 1 && index % labelEvery !== 0) return "";
      const includeYear = !spansYears && bucketType !== "hour" && (index === 0 || index === coordinates.length - 1);
      return `
        <text class="stats-chart-x-label" x="${item.x.toFixed(2)}" y="${spansYears ? height - 29 : height - 12}">
          ${escapeHtml(formatStatsChartBucket(item.bucket, bucketType, false, { includeYear }))}
        </text>`;
    })
    .join("");
  const dots = coordinates
    .map(
      (item) => `
        <circle class="stats-chart-point" cx="${item.x.toFixed(2)}" cy="${item.y.toFixed(2)}" r="4"></circle>`,
    )
    .join("");
  const tooltips = coordinates
    .map((item) => {
      const bucketLabel = formatStatsChartBucket(item.bucket, bucketType, true);
      const countLabel = `${item.count} ${t("stats.texts")}`;
      const detailLabel = `${item.inbound} ${t("stats.inbound_messages")} / ${item.outbound} ${t("stats.outbound_messages")}`;
      const label = `${bucketLabel}: ${countLabel} (${detailLabel})`;
      const tooltipWidth = 248;
      const tooltipHeight = 52;
      const tooltipX = clamp(item.x - tooltipWidth / 2, padLeft, width - padRight - tooltipWidth);
      let tooltipY = item.y - tooltipHeight - 10;
      if (tooltipY < 6) tooltipY = item.y + 12;
      if (tooltipY + tooltipHeight > plotBottom) tooltipY = Math.max(6, plotBottom - tooltipHeight);
      return `
        <g class="stats-chart-tooltip-group" tabindex="0" aria-label="${escapeHtml(label)}">
          <circle class="stats-chart-hit-area" cx="${item.x.toFixed(2)}" cy="${item.y.toFixed(2)}" r="11"></circle>
          <circle class="stats-chart-hover-point" cx="${item.x.toFixed(2)}" cy="${item.y.toFixed(2)}" r="4"></circle>
          <g class="stats-chart-tooltip" transform="translate(${tooltipX.toFixed(2)} ${tooltipY.toFixed(2)})">
            <rect width="${tooltipWidth}" height="${tooltipHeight}" rx="8"></rect>
            <text class="stats-chart-tooltip-title" x="11" y="17">${escapeHtml(bucketLabel)}</text>
            <text class="stats-chart-tooltip-count" x="11" y="33">${escapeHtml(countLabel)}</text>
            <text class="stats-chart-tooltip-detail" x="11" y="47">${escapeHtml(detailLabel)}</text>
          </g>
        </g>`;
    })
    .join("");

  return `
    <div class="stats-chart">
      <div class="stats-chart-summary">
        <strong>${escapeHtml(totalCount)}</strong>
        <span>${escapeHtml(t("stats.timeline_by", { metric: t("stats.texts"), bucket: statsBucketUnitLabel(bucketType) }))} · ${escapeHtml(dateRange)}</span>
      </div>
      <div class="stats-chart-plot">
        <svg class="stats-chart-svg" style="min-width:${width}px" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(
          `${totalCount} ${t("stats.texts")} ${dateRange}`,
        )}">
          ${gridLines}
          ${yearGuides}
          ${axisTitles}
          <polyline class="stats-chart-line" points="${linePoints}"></polyline>
          <g class="stats-chart-point-layer">${dots}</g>
          ${axisLabels}
          <g class="stats-chart-tooltip-layer">${tooltips}</g>
        </svg>
      </div>
    </div>`;
}

function renderStats(payload) {
  const totals = payload?.totals || {};
  const totalItems = [
    [t("stats.threads"), totals.conversations],
    [t("stats.inbox_conversations"), totals.inbox_conversations],
    [t("stats.hidden_conversations"), totals.hidden_conversations],
    [t("stats.unread_conversations"), totals.unread_conversations],
    [t("stats.texts"), totals.messages],
    [t("stats.inbound_messages"), totals.inbound_messages],
    [t("stats.outbound_messages"), totals.outbound_messages],
    [t("stats.voicemails"), totals.voicemails],
    [t("stats.failed_messages"), totals.failed_messages],
    [t("stats.pending_messages"), totals.pending_messages],
    [t("stats.media"), totals.attachments],
    [t("stats.people"), totals.contacts],
  ];
  const statusItems = (payload?.by_status || []).map((item) => [statsLabel(item.status), item.count]);
  const sourceItems = (payload?.by_source || []).map((item) => [statsLabel(item.source), item.count]);
  const typeItems = (payload?.by_type || []).map((item) => [statsLabel(item.message_type), item.count]);
  const directionItems = (payload?.by_direction || []).map((item) => [statsLabel(item.direction), item.count]);
  const timeline = normalizeStatsTimeline(payload);
  els.statsBody.innerHTML = `
    <section class="stats-section">
      <h3>${escapeHtml(t("stats.totals"))}</h3>
      <div class="stats-grid">${renderStatsList(totalItems)}</div>
    </section>
    <section class="stats-section">
      <h3>${escapeHtml(t("stats.by_status"))}</h3>
      <div class="stats-grid">${renderStatsList(statusItems)}</div>
    </section>
    <section class="stats-section">
      <h3>${escapeHtml(t("stats.by_source"))}</h3>
      <div class="stats-grid">${renderStatsList(sourceItems)}</div>
    </section>
    <section class="stats-section">
      <h3>${escapeHtml(t("stats.by_type"))}</h3>
      <div class="stats-grid">${renderStatsList(typeItems)}</div>
    </section>
    <section class="stats-section">
      <h3>${escapeHtml(t("stats.by_direction"))}</h3>
      <div class="stats-grid">${renderStatsList(directionItems)}</div>
    </section>
    <section class="stats-section">
      <h3>${escapeHtml(t("stats.timeline"))}</h3>
      ${renderStatsTimelineChart(timeline)}
    </section>`;
}

async function openStats() {
  renderStatsPeriodOptions();
  els.statsModal.classList.remove("hidden");
  els.statsModal.focus();
  syncNativePullRefreshEnabled();
  await loadStats();
}

function closeStats() {
  els.statsModal.classList.add("hidden");
  syncNativePullRefreshEnabled();
}

async function saveSettings(event) {
  event.preventDefault();
  if (isLimitedUser()) {
    const controls = els.settingsForm.querySelectorAll("input, select, button");
    controls.forEach((control) => {
      control.disabled = true;
    });
    try {
      await saveLimitedPreferences();
      closeSettings();
      toast(t("settings.saved"));
    } catch (error) {
      toast(error.message);
    } finally {
      controls.forEach((control) => {
        control.disabled = false;
      });
    }
    return;
  }
  const settings = {};
  const clear = [];
  els.settingsSections.querySelectorAll("[data-clear-setting]:checked").forEach((input) => {
    clear.push(input.dataset.clearSetting);
  });
  els.settingsSections.querySelectorAll("[data-setting-key]").forEach((input) => {
    const key = input.dataset.settingKey;
    const type = input.dataset.settingType;
    if (type === "secret") {
      if (input.value.trim() && !clear.includes(key)) settings[key] = input.value.trim();
      return;
    }
    if (type === "bool") {
      settings[key] = input.checked;
      return;
    }
    settings[key] = input.value;
  });
  const controls = els.settingsForm.querySelectorAll("input, select, button");
  controls.forEach((control) => {
    control.disabled = true;
  });
  try {
    const payload = await api("/api/settings", {
      method: "POST",
      body: JSON.stringify({ settings, clear }),
    });
    if (state.bootstrap) {
      state.bootstrap.settings = payload;
    }
    state.bootstrap = await api("/api/bootstrap");
    applyRuntimeSettings();
    renderBootstrap({ forceIdentities: true });
    renderThreadHeader();
    renderConversations();
    renderMessages(state.messages, "preserve");
    renderSettings(state.bootstrap.settings);
    closeSettings();
    toast(t("settings.saved"));
  } catch (error) {
    toast(error.message);
  } finally {
    controls.forEach((control) => {
      control.disabled = false;
    });
  }
}

function showComposerError(message) {
  els.composerError.textContent = message || "";
  els.composerError.classList.toggle("hidden", !message);
  requestAnimationFrame(updateComposerOffset);
}

const GSM_BASIC =
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ" +
  " !\"#¤%&'()*+,-./0123456789:;<=>?" +
  "¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM_EXTENDED = "^{}\\[~]|€";

function smsSegmentInfo(text) {
  let units = 0;
  let gsm = true;
  for (const char of text) {
    if (GSM_BASIC.includes(char)) {
      units += 1;
    } else if (GSM_EXTENDED.includes(char)) {
      units += 2;
    } else {
      gsm = false;
      break;
    }
  }
  if (!gsm) {
    units = text.length;
  }
  const singleLimit = gsm ? 160 : 70;
  const multiLimit = gsm ? 153 : 67;
  const segments = units === 0 ? 0 : units <= singleLimit ? 1 : Math.ceil(units / multiLimit);
  const currentLimit = segments <= 1 ? singleLimit : multiLimit * segments;
  return { units, segments, currentLimit, encoding: gsm ? "GSM" : "Unicode" };
}

function updateMessageCounter() {
  const { units, segments, currentLimit, encoding } = smsSegmentInfo(els.messageText.value || "");
  const segmentLabel = segments <= 1 ? "1 SMS" : `${segments} SMS`;
  els.messageCounter.textContent = units === 0 ? `0/${currentLimit}` : `${units}/${currentLimit} · ${segmentLabel}`;
  els.messageCounter.title = `${encoding} text encoding`;
  resizeComposerTextArea({ preserveViewport: true });
  renderSharedDraft();
}

function renderUploadedMedia() {
  renderSharedDraft();
  const activeUploads = state.mediaUploadProgress || [];
  if (!state.uploadedMedia.length && !activeUploads.length) {
    els.uploadList.classList.add("hidden");
    els.uploadList.innerHTML = "";
    requestAnimationFrame(updateComposerOffset);
    return;
  }
  const activeUploadHtml = activeUploads
    .map((item) => {
      const progress = Number.isFinite(item.progress) ? clamp(Math.round(item.progress), 0, 100) : null;
      const progressValue = progress === null ? "" : ` value="${progress}"`;
      const progressLabel = progress === null ? t("upload.uploading") : t("upload.progress", { percent: progress });
      return `
        <span class="upload-chip upload-progress-chip" title="${escapeHtml(item.name)}">
          <span>${escapeHtml(item.name || t("upload.default"))}</span>
          <progress class="upload-progress" max="100"${progressValue}></progress>
          <small>${escapeHtml(progressLabel)}</small>
        </span>`;
    })
    .join("");
  const uploadedHtml = state.uploadedMedia
    .map(
      (item, index) => `
        <span class="upload-chip" title="${escapeHtml(item.url)}">
          <span>${escapeHtml(item.original_filename || item.filename || t("upload.default"))}</span>
          <button type="button" data-remove-upload="${index}" title="${escapeHtml(t("common.remove"))}" aria-label="${escapeHtml(t("common.remove"))}">×</button>
        </span>`,
    )
    .join("");
  els.uploadList.innerHTML = activeUploadHtml + uploadedHtml;
  els.uploadList.classList.remove("hidden");
  requestAnimationFrame(updateComposerOffset);
}

function uploadResponsePayload(xhr) {
  if (xhr.response && typeof xhr.response === "object") return xhr.response;
  try {
    return JSON.parse(xhr.responseText || "{}");
  } catch {
    return {};
  }
}

function uploadMediaFile(file, { onProgress } = {}) {
  const form = new FormData();
  form.append("file", file);
  onProgress?.(0);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/uploads");
    xhr.responseType = "json";
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress?.((event.loaded / event.total) * 100);
      } else {
        onProgress?.(null);
      }
    });
    xhr.addEventListener("load", () => {
      const payload = uploadResponsePayload(xhr);
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve(payload);
        return;
      }
      if (xhr.status === 401) {
        window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      }
      if (xhr.status === 503 && String(payload.error || "").includes("sign-in is not configured")) {
        window.location.href = "/login?setup=1";
      }
      reject(new Error(payload.error || `Upload failed: ${xhr.status}`));
    });
    xhr.addEventListener("error", () => reject(new Error("Upload failed.")));
    xhr.addEventListener("abort", () => reject(new Error("Upload canceled.")));
    xhr.send(form);
  });
}

async function uploadSelectedMedia(files) {
  const selected = [...files];
  if (!selected.length) return;
  const uploadItems = selected.map((file) => ({
    id: state.nextMediaUploadProgressId++,
    file,
    name: file.name || t("upload.default"),
    progress: 0,
  }));
  state.mediaUploadProgress.push(...uploadItems);
  state.isUploadingMedia = true;
  els.mediaFiles.disabled = true;
  els.sendButton.disabled = true;
  showComposerError("");
  renderUploadedMedia();
  try {
    for (const item of uploadItems) {
      const uploaded = await uploadMediaFile(item.file, {
        onProgress: (progress) => {
          item.progress = progress;
          renderUploadedMedia();
        },
      });
      state.uploadedMedia.push(uploaded);
      state.mediaUploadProgress = state.mediaUploadProgress.filter((upload) => upload.id !== item.id);
      renderUploadedMedia();
      saveAndRenderComposerDraftIfComposerBlurred();
    }
    toast(selected.length === 1 ? t("upload.one") : t("upload.many", { count: selected.length }));
  } catch (error) {
    const itemIds = new Set(uploadItems.map((item) => item.id));
    state.mediaUploadProgress = state.mediaUploadProgress.filter((item) => !itemIds.has(item.id));
    renderUploadedMedia();
    showComposerError(error.message);
    toast(error.message);
  } finally {
    state.isUploadingMedia = false;
    els.mediaFiles.disabled = false;
    els.sendButton.disabled = false;
    els.mediaFiles.value = "";
    updateComposerOffset();
  }
}

function renderFaxFromOptions() {
  if (!els.faxFromNumber) return;
  els.faxFromNumber.innerHTML = (state.bootstrap?.identities || [])
    .filter((identity) => identity.is_active)
    .map(
      (identity) =>
        `<option value="${escapeHtml(identity.phone_number)}">${escapeHtml(identity.label)} · ${escapeHtml(
          phoneDisplay(identity.phone_number),
        )}</option>`,
    )
    .join("");
}

function setFaxFile(file) {
  state.faxFile = file || null;
  if (els.faxFilename) {
    els.faxFilename.textContent = file?.name || t("fax.choose_document");
  }
}

function setFaxModalOpen(open) {
  els.faxModal?.classList.toggle("hidden", !open);
  syncNativePullRefreshEnabled();
  if (!open) return;
  renderFaxFromOptions();
  const recipients = currentRecipients();
  els.faxToNumber.value = recipients[0] || "";
  els.faxFromNumber.value = els.fromNumber.value || state.bootstrap?.default_identity || els.faxFromNumber.value;
  setFaxFile(null);
  if (els.faxFile) els.faxFile.value = "";
  requestAnimationFrame(() => (els.faxToNumber.value ? els.faxFile?.focus() : els.faxToNumber.focus()));
}

function openFaxModal() {
  if (!commitPendingRecipientInput()) return;
  showComposerError("");
  setFaxModalOpen(true);
}

function closeFaxModal() {
  setFaxModalOpen(false);
}

async function sendCurrentFax(event) {
  event.preventDefault();
  if (!commitPendingRecipientInput()) return;
  const toNumber = normalizeDraftPhone(els.faxToNumber.value);
  if (!isUsableDraftPhone(toNumber)) {
    toast(t("fax.no_recipient"));
    els.faxToNumber.focus();
    return;
  }
  if (!state.faxFile) {
    toast(t("fax.no_document"));
    els.faxFile?.focus();
    return;
  }
  els.faxSend.disabled = true;
  els.faxFile.disabled = true;
  try {
    const uploaded = await uploadMediaFile(state.faxFile);
    const recipients = currentRecipients();
    const conversationId =
      recipients.length === 1 && normalizeDraftPhone(recipients[0]) === toNumber ? state.currentConversationId : null;
    const payload = await api("/api/fax/send", {
      method: "POST",
      body: JSON.stringify({
        conversation_id: conversationId,
        from_number: els.faxFromNumber.value,
        to_number: toNumber,
        media_url: uploaded.url,
        filename: uploaded.original_filename || state.faxFile.name,
      }),
    });
    syncUnreadConversationCount(payload.unread_count);
    closeFaxModal();
    await loadConversations({ preserveScroll: true });
    if (payload.conversation_id) {
      await openConversation(payload.conversation_id);
    }
    toast(t("fax.sent"));
  } catch (error) {
    toast(error.message);
  } finally {
    els.faxSend.disabled = false;
    els.faxFile.disabled = false;
  }
}

function updateVoiceGreetingPreview(container, url) {
  if (!container) return;
  const row = container.querySelector(".voice-upload-row");
  const oldWrap = container.querySelector(".voice-greeting-preview-wrap");
  let preview = row?.querySelector(".voice-greeting-preview") || container.querySelector(".voice-greeting-preview");
  if (!url) {
    if (preview) preview.remove();
    if (oldWrap) oldWrap.remove();
    return;
  }
  if (!preview) {
    preview = document.createElement("audio");
    preview.className = "voice-greeting-preview";
    preview.controls = true;
    preview.preload = "metadata";
  }
  if (row && preview.parentElement !== row) {
    row.append(preview);
  }
  if (oldWrap) {
    oldWrap.remove();
  }
  preview.src = url;
}

async function uploadVoiceGreetingFile(input) {
  const file = input.files?.[0];
  if (!file) return;
  const container = input.closest(".identity-card, .setting-field");
  const urlInput = container?.querySelector(".identity-voice-greeting-media-url, .setting-voice-greeting-url");
  const control = input.closest(".voice-greeting-upload-control");
  input.disabled = true;
  if (control) control.classList.add("disabled");
  try {
    const uploaded = await uploadMediaFile(file);
    if (urlInput) urlInput.value = uploaded.url;
    updateVoiceGreetingPreview(container, uploaded.url);
    updateIdentityDirtyState(urlInput || input);
    toast(t("voice.greeting_uploaded"));
  } catch (error) {
    toast(error.message);
  } finally {
    input.disabled = false;
    input.value = "";
    if (control) control.classList.remove("disabled");
  }
}

function initialConversationIdFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const queryValue = Number(params.get("conversation") || params.get("conversation_id") || "0");
  if (queryValue) return queryValue;
  const hash = String(window.location.hash || "").replace(/^#/, "");
  const hashParams = new URLSearchParams(hash);
  return Number(hashParams.get("conversation") || hashParams.get("conversation_id") || "0");
}

function clearInitialConversationUrl(conversationId) {
  if (!conversationId || !history.replaceState) return;
  const url = new URL(window.location.href);
  url.searchParams.delete("conversation");
  url.searchParams.delete("conversation_id");
  if (url.hash.includes("conversation")) {
    url.hash = "";
  }
  history.replaceState({ textingApp: true, view: "thread", conversationId }, "", url.pathname + url.search + url.hash);
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function localTimeParts(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  };
}

function localeForLanguage() {
  if (state.language === "es") return "es";
  if (state.language === "fr") return "fr";
  return "en";
}

const DATE_TIME_FORMATTERS = new Map();

function dateTimeFormatter(options) {
  const locale = localeForLanguage();
  const key = `${locale}:${JSON.stringify(options)}`;
  let formatter = DATE_TIME_FORMATTERS.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    DATE_TIME_FORMATTERS.set(key, formatter);
  }
  return formatter;
}

function dateForDisplay(parts) {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour || 0, parts.minute || 0));
}

function isBeforeCurrentYear(parts) {
  return Number(parts?.year) < new Date().getFullYear();
}

function formatClock(parts) {
  return dateTimeFormatter({
    hour: "numeric",
    minute: "2-digit",
    hour12: state.language === "en",
    timeZone: "UTC",
  }).format(dateForDisplay(parts));
}

function formatTime(value, compact = false) {
  if (!value) return "";
  const parts = localTimeParts(value);
  if (!parts) return "";
  const includeYear = isBeforeCurrentYear(parts);
  const month = dateTimeFormatter({
    month: compact ? "short" : "long",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(dateForDisplay(parts));
  return compact ? `${month}, ${formatClock(parts)}` : `${month} ${formatClock(parts)}`;
}

function formatDay(value) {
  const parts = localTimeParts(value);
  if (!parts) return "";
  return dateTimeFormatter({
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(dateForDisplay({ ...parts, hour: 12, minute: 0 }));
}

function initials(name) {
  const value = String(name || "").trim();
  const digits = value.replace(/\D/g, "");
  if (digits.length >= 7 && !/[A-Za-z]/.test(value)) {
    return "?";
  }
  const parts = (value || "?").split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "?";
}

function participantInitials(participant) {
  const saved = participantSavedName(participant);
  return initials(saved || participant?.display || phoneDisplay(participant?.phone_number));
}

function conversationAvatarHtml(conversation, selected = false) {
  if (selected) return "✓";
  const title = conversation.title || t("conversation.unknown");
  const participants = (conversation.participants || []).filter((participant) => participant.role === "participant");
  if (conversation.kind !== "group" || participants.length < 2) {
    return escapeHtml(initials(title));
  }
  if (participants.length === 2) {
    return `<span class="avatar-group avatar-group-two" aria-hidden="true">
      ${participants
        .slice(0, 2)
        .map((participant) => `<span class="avatar-part">${escapeHtml(participantInitials(participant))}</span>`)
        .join("")}
    </span>`;
  }
  const cells = participants.slice(0, 4);
  while (cells.length < 4) cells.push(null);
  return `<span class="avatar-group avatar-group-many" aria-hidden="true">
    ${cells
      .map((participant) =>
        participant
          ? `<span class="avatar-part">${escapeHtml(participantInitials(participant))}</span>`
          : `<span class="avatar-part avatar-part-empty"></span>`,
      )
      .join("")}
  </span>`;
}

function phoneDisplay(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return phone;
}

function cleanReactionText(value) {
  return String(value || "")
    .normalize("NFC")
    .replace(REACTION_INVISIBLE_PATTERN, "")
    .replace(REACTION_SPACING_PATTERN, " ")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/[ \t\f\v]*\n[ \t\f\v]*/g, "\n")
    .trim();
}

function emojiLikeSymbolFromText(value) {
  const chars = [...String(value || "")];
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    const code = char.codePointAt(0);
    const isEmojiLike =
      (code >= 0x1f000 && code <= 0x1faff) ||
      (code >= 0x2600 && code <= 0x27bf) ||
      code === 0x203c ||
      code === 0x2049;
    if (!isEmojiLike) continue;
    let symbol = char;
    while (index + 1 < chars.length) {
      const nextCode = chars[index + 1].codePointAt(0);
      const isModifier = nextCode === 0xfe0f || (nextCode >= 0x1f3fb && nextCode <= 0x1f3ff);
      if (!isModifier) break;
      index += 1;
      symbol += chars[index];
    }
    return symbol === "❤" ? "❤️" : symbol;
  }
  return "";
}

function normalizeReactionIcon(value) {
  const icon = cleanReactionText(value);
  const reactedMatch = icon.match(/^reacted\s+(.+)$/iu);
  if (reactedMatch) return normalizeReactionIcon(reactedMatch[1]);
  const wordIcon = REACTION_WORDS.get(icon.toLowerCase());
  if (wordIcon) return wordIcon;
  if (icon === "❤") return "❤️";
  if (REACTION_SYMBOLS.has(icon)) return icon;
  const emojiIcon = emojiLikeSymbolFromText(icon);
  if (emojiIcon) return emojiIcon;
  return "";
}

function parseMessageReaction(message) {
  if (!message?.text || (message.attachments || []).length) return null;
  const text = cleanReactionText(message.text);
  let match = text.match(/^(.{1,18}?)\s+to\s+[“"]([\s\S]+)[”"]$/iu);
  if (match) {
    const icon = normalizeReactionIcon(match[1]);
    const targetText = cleanReactionText(match[2]);
    if (icon && targetText) return { icon, targetText };
  }
  match = text.match(/^(liked|loved|disliked|laughed at|emphasized|questioned)\s+[“"]([\s\S]+)[”"]$/iu);
  if (match) {
    const icon = normalizeReactionIcon(match[1]);
    const targetText = cleanReactionText(match[2]);
    if (icon && targetText) return { icon, targetText };
  }
  return null;
}

function reactionComparableText(value) {
  return cleanReactionText(value).toLowerCase();
}

function findReactionTargetMessage(messages, reactionMessage, targetText) {
  const comparableTarget = reactionComparableText(targetText);
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const candidate = messages[index];
    if (!candidate?.text) continue;
    if (candidate.from_number && reactionMessage.from_number && candidate.from_number === reactionMessage.from_number) {
      continue;
    }
    const versions = [candidate.text, ...(candidate.edit_history || []).map((version) => version.text)];
    if (versions.some((text) => reactionComparableText(text) === comparableTarget)) return candidate;
  }
  return null;
}

function messagesWithInlineReactions(messages) {
  const visibleMessages = [];
  messages.forEach((rawMessage) => {
    const reaction = parseMessageReaction(rawMessage);
    const target = reaction ? findReactionTargetMessage(visibleMessages, rawMessage, reaction.targetText) : null;
    if (target) {
      target.inline_reactions.push({
        ...reaction,
        id: rawMessage.id,
        from_display: rawMessage.from_display,
        from_number: rawMessage.from_number,
      });
      return;
    }
    if (reaction) {
      visibleMessages.push({
        ...rawMessage,
        text: "",
        standalone_reaction: reaction,
        inline_reactions: [...(rawMessage.inline_reactions || [])],
      });
      return;
    }
    visibleMessages.push({ ...rawMessage, inline_reactions: [...(rawMessage.inline_reactions || [])] });
  });
  return visibleMessages;
}

function participantDisplay(participant) {
  const phone = phoneDisplay(participant.phone_number);
  if (!participant.display || participant.display === phone || participant.display === participant.phone_number) {
    return phone;
  }
  return `${participant.display} ${phone}`;
}

function participantTitleDisplay(participant) {
  return participantSavedName(participant) || phoneDisplay(participant?.phone_number);
}

const GROUP_HEADER_MEMBER_LIMIT = 3;

function groupParticipantOverflowHtml(hiddenCount) {
  if (hiddenCount <= 0) return "";
  const label = t("group.more_members", { count: hiddenCount });
  return `<button class="participant-overflow-button" type="button" data-group-members-open aria-haspopup="dialog" title="${escapeHtml(
    label,
  )}" aria-label="${escapeHtml(label)}">+${hiddenCount}</button>`;
}

function groupTitleHtml(participants) {
  const visibleParticipants = participants.slice(0, GROUP_HEADER_MEMBER_LIMIT);
  const memberList = visibleParticipants
    .map(
      (participant) => `<button class="participant-name-button thread-title-participant-button" type="button" data-participant-phone="${escapeHtml(
        participant.phone_number,
      )}" title="${escapeHtml(t("contact.rename"))}">${escapeHtml(participantTitleDisplay(participant))}</button>`,
    )
    .join("");
  return memberList + groupParticipantOverflowHtml(participants.length - visibleParticipants.length);
}

function groupParticipantLineHtml(participants, { showMemberNames = false } = {}) {
  const visibleParticipants = participants.slice(0, GROUP_HEADER_MEMBER_LIMIT);
  const memberList = visibleParticipants
    .map(
      (participant) => `<button class="participant-name-button participant-line-participant-button" type="button" data-participant-phone="${escapeHtml(
        participant.phone_number,
      )}" title="${escapeHtml(t("contact.rename"))}">${escapeHtml(
        showMemberNames ? participantTitleDisplay(participant) : phoneDisplay(participant.phone_number),
      )}</button>`,
    )
    .join("");
  return `<button class="participant-list-label members-list-button" type="button" data-group-members-open aria-haspopup="dialog" title="${escapeHtml(
    t("group.members_open"),
  )}">${escapeHtml(t("group.members"))}</button>${memberList}${groupParticipantOverflowHtml(
    participants.length - visibleParticipants.length,
  )}`;
}

function participantColor(participant) {
  const color = String(participant?.color || "").trim();
  return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : "#46515f";
}

function groupMemberPhones(members = state.groupMemberDraft) {
  return members.map((participant) => participant.phone_number);
}

function groupMembershipChanged() {
  const original = [...state.groupMemberOriginalPhones].sort();
  const draft = [...groupMemberPhones()].sort();
  return original.length !== draft.length || original.some((phone, index) => phone !== draft[index]);
}

function clearGroupMemberSuggestions() {
  state.groupMemberSuggestionSeq += 1;
  state.groupMemberSuggestions = [];
  state.groupMemberSuggestionIndex = -1;
  if (!els.groupMemberSuggestions || !els.groupMemberInput) return;
  els.groupMemberSuggestions.innerHTML = "";
  els.groupMemberSuggestions.classList.add("hidden");
  els.groupMemberInput.setAttribute("aria-expanded", "false");
  els.groupMemberInput.removeAttribute("aria-activedescendant");
}

function renderGroupMemberSuggestions() {
  if (!state.groupMemberSuggestions.length) {
    clearGroupMemberSuggestions();
    return;
  }
  els.groupMemberSuggestions.innerHTML = state.groupMemberSuggestions
    .map((contact, index) => {
      const active = index === state.groupMemberSuggestionIndex;
      const manual = contact.kind === "manual";
      const title = manual ? t("recipient.text_number", { number: contact.phone_display }) : contact.display_name;
      const detail = manual ? "" : `${contact.phone_display}${contact.label ? ` ${contact.label}` : ""}`;
      return `
        <button
          class="recipient-suggestion ${manual ? "manual-recipient" : ""} ${active ? "active" : ""}"
          id="group-member-suggestion-${index}"
          role="option"
          type="button"
          aria-selected="${active ? "true" : "false"}"
          data-group-member-suggestion-index="${index}"
        >
          <strong>${escapeHtml(title)}</strong>
          ${detail ? `<span>${escapeHtml(detail)}</span>` : ""}
        </button>`;
    })
    .join("");
  els.groupMemberSuggestions.classList.remove("hidden");
  els.groupMemberInput.setAttribute("aria-expanded", "true");
  if (state.groupMemberSuggestionIndex >= 0) {
    els.groupMemberInput.setAttribute(
      "aria-activedescendant",
      `group-member-suggestion-${state.groupMemberSuggestionIndex}`,
    );
  }
}

function groupMemberSelfParticipants(conversation = groupMemberSourceConversation()) {
  return (conversation?.participants || []).filter((participant) => participant.role === "self");
}

function renderGroupMembersModal() {
  const participants = state.groupMemberDraft;
  const selfParticipants = groupMemberSelfParticipants();
  const listedParticipants = [...participants, ...selfParticipants];
  const canRemove = participants.length > 1;
  const persistedPhones = new Set(state.groupMemberOriginalPhones);
  els.groupMembersSummary.textContent = t("group.members_count", { count: listedParticipants.length });
  els.groupMembersList.innerHTML = listedParticipants
    .map((participant) => {
      const isSelf = participant.role === "self";
      const savedName = participantSavedName(participant);
      const displayName = isSelf
        ? savedName
          ? `${savedName} · ${t("group.you")}`
          : t("group.you")
        : savedName || t("group.unnamed_member");
      const accessibleName = isSelf ? t("group.you") : savedName || phoneDisplay(participant.phone_number);
      const color = participantColor(participant);
      const canSetColor = !isSelf && persistedPhones.has(participant.phone_number);
      const memberCopy = `
        <span class="avatar group-member-avatar" aria-hidden="true">${escapeHtml(
          participantInitials(participant),
        )}</span>
        <span class="group-member-copy">
          <strong>${escapeHtml(displayName)}</strong>
          <span>${escapeHtml(phoneDisplay(participant.phone_number))}</span>
        </span>`;
      const contactControl = isSelf
        ? `<div class="group-member-contact group-member-self-contact" style="--participant-color:${escapeHtml(
            color,
          )}">${memberCopy}</div>`
        : `<button
            class="group-member-contact"
            type="button"
            data-rename-group-member="${escapeHtml(participant.phone_number)}"
            title="${escapeHtml(t("group.rename_member", { name: accessibleName }))}"
            aria-label="${escapeHtml(t("group.rename_member", { name: accessibleName }))}"
            style="--participant-color:${escapeHtml(color)}"
          >${memberCopy}</button>`;
      const removeAttributes = isSelf
        ? `disabled title="${escapeHtml(t("group.cannot_remove_self"))}" aria-label="${escapeHtml(
            t("group.cannot_remove_self"),
          )}"`
        : `data-remove-group-member="${escapeHtml(participant.phone_number)}" title="${escapeHtml(
            t("group.remove_member", { name: accessibleName }),
          )}" aria-label="${escapeHtml(t("group.remove_member", { name: accessibleName }))}" ${
            canRemove ? "" : "disabled"
          }`;
      return `
        <article class="group-member-row" role="listitem" data-group-member-role="${isSelf ? "self" : "participant"}">
          ${contactControl}
          <input
            class="group-member-color"
            type="color"
            value="${escapeHtml(color)}"
            ${isSelf ? "" : `data-group-member-color="${escapeHtml(participant.phone_number)}"`}
            title="${escapeHtml(t("group.member_color", { name: accessibleName }))}"
            aria-label="${escapeHtml(t("group.member_color", { name: accessibleName }))}"
            ${canSetColor ? "" : "disabled"}
          />
          <button
            class="small-button danger-button group-member-remove"
            type="button"
            ${removeAttributes}
          >×</button>
        </article>`;
    })
    .join("");
  els.groupMembersCreate.textContent = t(
    participants.length > 1 ? "group.create_branch" : "group.create_direct_branch",
  );
  els.groupMembersCreate.disabled = !groupMembershipChanged() || participants.length < 1;
}

function groupMemberSourceConversation() {
  if (Number(state.currentConversation?.id) !== Number(state.groupMemberSourceConversationId)) return null;
  return state.currentConversation;
}

function addGroupMember(raw, displayName = "") {
  const phone = normalizeDraftPhone(raw);
  if (!isUsableDraftPhone(phone)) {
    toast(t("recipient.needs_phone"));
    return false;
  }
  const conversation = groupMemberSourceConversation();
  const selfPhones = new Set(
    (conversation?.participants || [])
      .filter((participant) => participant.role === "self")
      .map((participant) => participant.phone_number),
  );
  if (selfPhones.has(phone) || phone === els.fromNumber.value) {
    toast(t("group.member_is_sender"));
    return false;
  }
  if (!groupMemberPhones().includes(phone)) {
    state.groupMemberDraft.push({
      role: "participant",
      phone_number: phone,
      display: usefulContactName(phone, displayName) || phoneDisplay(phone),
    });
  }
  els.groupMemberInput.value = "";
  clearGroupMemberSuggestions();
  renderGroupMembersModal();
  return true;
}

function removeGroupMember(phone) {
  if (state.groupMemberDraft.length <= 1) {
    toast(t("group.minimum_members"));
    return;
  }
  state.groupMemberDraft = state.groupMemberDraft.filter(
    (participant) => participant.phone_number !== phone,
  );
  clearGroupMemberSuggestions();
  renderGroupMembersModal();
}

function openGroupMemberContactRename(phone) {
  const participant = state.groupMemberDraft.find((item) => item.phone_number === phone);
  if (!participant || !els.groupMembersModal) return;
  state.groupMemberContactEditingPhone = participant.phone_number;
  els.groupMembersModal.classList.add("hidden");
  openContactRename(participant);
}

async function saveGroupMemberColor(phone, rawColor) {
  const source = groupMemberSourceConversation();
  const participant = state.groupMemberDraft.find((item) => item.phone_number === phone);
  const color = String(rawColor || "").trim().toLowerCase();
  if (!source || !participant || !/^#[0-9a-f]{6}$/.test(color)) {
    renderGroupMembersModal();
    return;
  }
  const sourceConversationId = Number(source.id);
  const input = els.groupMembersList.querySelector(`[data-group-member-color="${CSS.escape(phone)}"]`);
  if (input) input.disabled = true;
  try {
    const payload = await api(`/api/conversations/${source.id}/participants/color`, {
      method: "POST",
      body: JSON.stringify({ phone_number: phone, color }),
    });
    if (payload.conversation) mergeConversationIntoLoadedState(payload.conversation);
    const refreshedParticipant = (payload.conversation?.participants || []).find(
      (item) => item.role === "participant" && item.phone_number === phone,
    );
    if (
      Number(state.groupMemberSourceConversationId) === sourceConversationId &&
      groupMemberSourceConversation()
    ) {
      const currentDraftParticipant = state.groupMemberDraft.find((item) => item.phone_number === phone);
      if (currentDraftParticipant) Object.assign(currentDraftParticipant, refreshedParticipant || {}, { color });
      renderGroupMembersModal();
    }
    if (Number(state.currentConversationId) === sourceConversationId) {
      state.messages = state.messages.map((message) =>
        message.direction === "inbound" && message.from_number === phone
          ? { ...message, sender_color: color }
          : message,
      );
      renderThreadHeader();
      renderMessages(state.messages, "preserve");
      toast(t("group.color_saved"));
    }
  } catch (error) {
    if (
      Number(state.groupMemberSourceConversationId) === sourceConversationId &&
      groupMemberSourceConversation()
    ) {
      renderGroupMembersModal();
    }
    toast(error.message);
  }
}

function moveGroupMemberSuggestion(delta) {
  if (!state.groupMemberSuggestions.length) return;
  const count = state.groupMemberSuggestions.length;
  state.groupMemberSuggestionIndex = (state.groupMemberSuggestionIndex + delta + count) % count;
  renderGroupMemberSuggestions();
}

function chooseGroupMemberSuggestion(index = state.groupMemberSuggestionIndex) {
  const contact = state.groupMemberSuggestions[index];
  if (!contact) return false;
  return addGroupMember(contact.phone_number, contact.kind === "manual" ? "" : contact.display_name);
}

function blurActiveElementWithin(container) {
  const activeElement = document.activeElement;
  if (activeElement && container?.contains(activeElement) && typeof activeElement.blur === "function") {
    activeElement.blur();
  }
}

async function searchGroupMemberSuggestions() {
  const term = els.groupMemberInput.value.trim();
  if (!term || !groupMemberSourceConversation()) {
    clearGroupMemberSuggestions();
    return;
  }
  const seq = ++state.groupMemberSuggestionSeq;
  const normalized = normalizeDraftPhone(term);
  const selected = new Set(groupMemberPhones());
  const selfPhones = new Set(
    (groupMemberSourceConversation().participants || [])
      .filter((participant) => participant.role === "self")
      .map((participant) => participant.phone_number),
  );
  const manualSuggestion =
    isUsableDraftPhone(normalized) && !selected.has(normalized) && !selfPhones.has(normalized)
      ? {
          kind: "manual",
          phone_number: normalized,
          phone_display: phoneDisplay(normalized),
          display_name: "",
          label: "",
        }
      : null;
  try {
    const payload = await api(`/api/contacts?q=${encodeURIComponent(term)}`);
    if (seq !== state.groupMemberSuggestionSeq) return;
    const seen = new Set(manualSuggestion ? [manualSuggestion.phone_number] : []);
    const contacts = (payload.contacts || []).filter((contact) => {
      const phone = contact.phone_number;
      if (!phone || selected.has(phone) || selfPhones.has(phone) || seen.has(phone)) return false;
      seen.add(phone);
      return true;
    });
    state.groupMemberSuggestions = manualSuggestion ? [manualSuggestion, ...contacts] : contacts;
    state.groupMemberSuggestionIndex = state.groupMemberSuggestions.length ? 0 : -1;
    renderGroupMemberSuggestions();
  } catch (error) {
    if (manualSuggestion && seq === state.groupMemberSuggestionSeq) {
      state.groupMemberSuggestions = [manualSuggestion];
      state.groupMemberSuggestionIndex = 0;
      renderGroupMemberSuggestions();
      return;
    }
    clearGroupMemberSuggestions();
    toast(error.message);
  }
}

function closeGroupMembersModal({ restoreFocus = false } = {}) {
  if (!els.groupMembersModal) return;
  blurActiveElementWithin(els.groupMembersModal);
  els.groupMembersModal.classList.add("hidden");
  state.groupMemberSourceConversationId = null;
  state.groupMemberOriginalPhones = [];
  state.groupMemberDraft = [];
  state.groupMemberContactEditingPhone = "";
  if (els.groupMemberInput) els.groupMemberInput.value = "";
  clearGroupMemberSuggestions();
  syncNativePullRefreshEnabled();
  if (restoreFocus) {
    els.participantLine.querySelector("[data-group-members-open]")?.focus();
  }
}

function openGroupMembersModal() {
  const conversation = state.currentConversation;
  if (conversation?.kind !== "group" || !els.groupMembersModal) return;
  blurActiveElementWithin(document);
  const participants = (conversation.participants || []).filter(
    (participant) => participant.role === "participant",
  );
  state.groupMemberSourceConversationId = Number(conversation.id);
  state.groupMemberContactEditingPhone = "";
  state.groupMemberOriginalPhones = participants.map((participant) => participant.phone_number);
  state.groupMemberDraft = participants.map((participant) => ({ ...participant }));
  clearGroupMemberSuggestions();
  renderGroupMembersModal();
  els.groupMembersModal.classList.remove("hidden");
  syncNativePullRefreshEnabled();
  requestAnimationFrame(() => els.groupMembersModal?.focus({ preventScroll: true }));
}

async function createGroupMembershipBranch() {
  const source = groupMemberSourceConversation();
  const recipients = groupMemberPhones();
  if (!source || !groupMembershipChanged()) {
    toast(t("group.no_changes"));
    return;
  }
  if (recipients.length < 1) {
    toast(t("group.minimum_members"));
    return;
  }
  const controls = els.groupMembersModal.querySelectorAll("input, button");
  controls.forEach((control) => {
    control.disabled = true;
  });
  try {
    const payload = await api("/api/conversations", {
      method: "POST",
      body: JSON.stringify({
        recipients,
        from_number: els.fromNumber.value,
        branched_from_conversation_id: source.id,
      }),
    });
    const conversationId = Number(payload.conversation_id);
    let nameWarning = "";
    if (payload.created && recipients.length > 1 && source.custom_title && conversationId) {
      try {
        await api(`/api/conversations/${conversationId}/title`, {
          method: "POST",
          body: JSON.stringify({ title: source.custom_title }),
        });
      } catch (error) {
        nameWarning = error.message;
      }
    }
    closeGroupMembersModal();
    await loadConversations({ append: false, preserveScroll: true });
    await openConversation(conversationId);
    toast(
      nameWarning
        ? t("group.branch_created_name_warning", { detail: nameWarning })
        : payload.created
          ? t(recipients.length > 1 ? "group.branch_created" : "group.direct_branch_created")
          : t("group.existing_membership"),
    );
  } catch (error) {
    toast(error.message);
    if (!els.groupMembersModal.classList.contains("hidden")) renderGroupMembersModal();
  } finally {
    if (!els.groupMembersModal.classList.contains("hidden")) {
      controls.forEach((control) => {
        control.disabled = false;
      });
      renderGroupMembersModal();
    }
  }
}

function updateParticipantRowVisibility() {
  const hasDetail = Boolean((els.participantLine?.textContent || "").trim() || els.participantLine?.children.length);
  const hasNameAction = Boolean(
    (els.contactNameToggle && !els.contactNameToggle.hidden) ||
      (els.groupNameToggle && !els.groupNameToggle.hidden),
  );
  els.participantLine?.parentElement?.classList.toggle("hidden", !hasDetail && !hasNameAction);
}

function renderBranchReference(conversation) {
  if (!els.branchReference || !els.branchReferenceLink) return;
  const reference = conversation?.branched_from;
  const conversationId = Number(reference?.id);
  if (!Number.isInteger(conversationId) || conversationId <= 0) {
    els.branchReference.classList.add("hidden");
    els.branchReferenceLink.textContent = "";
    els.branchReferenceLink.removeAttribute("data-conversation-id");
    els.branchReferenceLink.setAttribute("href", "#");
    els.branchReferenceLink.removeAttribute("title");
    els.branchReferenceLink.removeAttribute("aria-label");
    return;
  }
  const title = String(reference.title || t("thread.conversation"));
  const accessibleLabel = t("group.open_original", { title });
  els.branchReferenceLink.textContent = title;
  els.branchReferenceLink.dataset.conversationId = String(conversationId);
  els.branchReferenceLink.href = `?conversation=${encodeURIComponent(conversationId)}`;
  els.branchReferenceLink.title = accessibleLabel;
  els.branchReferenceLink.setAttribute("aria-label", accessibleLabel);
  els.branchReference.classList.remove("hidden");
}

function normalizeDraftPhone(raw) {
  const text = String(raw || "").trim();
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return text;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (text.startsWith("+") || digits.length >= 7) return `+${digits}`;
  return text;
}

function isUsableDraftPhone(phone) {
  return phone.startsWith("+") && phone.replace(/\D/g, "").length >= 7;
}

function pendingRecipientPhone() {
  if (state.currentConversation) return "";
  const raw = els.recipientInput.value.trim();
  if (!raw) return "";
  const phone = normalizeDraftPhone(raw);
  return isUsableDraftPhone(phone) ? phone : "";
}

function usefulContactName(phone, displayName = "") {
  const phoneText = phoneDisplay(phone);
  const name = String(displayName || "").trim();
  if (!name || name === phone || name === phoneText) return "";
  return name;
}

function draftRecipientDisplay(phone, { includePhone = false } = {}) {
  const name = state.recipientDraftLabels[phone] || "";
  if (!name) return phoneDisplay(phone);
  return includePhone ? `${name} ${phoneDisplay(phone)}` : name;
}

function currentDirectParticipant(conversation = state.currentConversation) {
  const participants = (conversation?.participants || []).filter((participant) => participant.role === "participant");
  return conversation?.kind === "direct" && participants.length === 1 ? participants[0] : null;
}

function participantByPhone(phone, conversation = state.currentConversation) {
  const normalized = String(phone || "");
  if (!normalized) return null;
  return (conversation?.participants || []).find(
    (participant) => participant.role === "participant" && participant.phone_number === normalized,
  ) || null;
}

function currentContactNameParticipant(conversation = state.currentConversation) {
  return (
    participantByPhone(state.contactNameParticipantPhone, conversation) ||
    state.groupMemberDraft.find((participant) => participant.phone_number === state.contactNameParticipantPhone) ||
    currentDirectParticipant(conversation)
  );
}

function participantSavedName(participant) {
  if (!participant) return "";
  const phone = phoneDisplay(participant.phone_number);
  const display = String(participant.display || "").trim();
  if (!display || display === phone || display === participant.phone_number) return "";
  return display;
}

function isContactNameModalOpen() {
  return Boolean(els.contactNameModal && !els.contactNameModal.classList.contains("hidden"));
}

function closeInlineContactNameEditor() {
  if (els.contactNameForm.classList.contains("hidden")) return false;
  blurActiveElementWithin(els.contactNameForm);
  els.contactNameForm.classList.add("hidden");
  state.contactNameParticipantPhone = "";
  state.contactNameEditingConversationId = null;
  return true;
}

function closeContactNameModal({ restoreFocus = false } = {}) {
  if (!els.contactNameModal) return;
  const groupMemberPhone = state.groupMemberContactEditingPhone;
  blurActiveElementWithin(els.contactNameModal);
  els.contactNameModal.classList.add("hidden");
  state.contactNameParticipantPhone = "";
  state.contactNameEditingConversationId = null;
  state.groupMemberContactEditingPhone = "";
  if (groupMemberPhone && groupMemberSourceConversation() && els.groupMembersModal) {
    renderGroupMembersModal();
    els.groupMembersModal.classList.remove("hidden");
    syncNativePullRefreshEnabled();
    requestAnimationFrame(() => {
      els.groupMembersList
        ?.querySelector(`[data-rename-group-member="${CSS.escape(groupMemberPhone)}"]`)
        ?.focus();
    });
    return;
  }
  syncNativePullRefreshEnabled();
  if (restoreFocus) {
    els.threadTitle?.focus();
  }
}

function openContactNameModal(participant) {
  if (!participant || !els.contactNameModal || !els.contactNameModalInput) return;
  closeInlineContactNameEditor();
  state.contactNameParticipantPhone = participant.phone_number;
  state.contactNameEditingConversationId = Number(state.currentConversation?.id) || null;
  setGroupNameEditor(false);
  els.contactNameModalInput.value = participantSavedName(participant);
  els.contactNameModal.classList.remove("hidden");
  syncNativePullRefreshEnabled();
  requestAnimationFrame(() => {
    els.contactNameModalInput.focus();
    els.contactNameModalInput.select();
  });
}

function valueIsTruthy(value) {
  if (value === true || value === 1) return true;
  return ["1", "true", "yes", "on"].includes(String(value ?? "").trim().toLowerCase());
}

function conversationIsRead(conversation) {
  if (!conversation) return false;
  if (conversation.manual_unread_at) return false;
  if (conversation.needs_attention !== undefined && conversation.needs_attention !== null && conversation.needs_attention !== "") {
    return !valueIsTruthy(conversation.needs_attention);
  }
  const lastDirection = String(conversation.last_direction || "").toLowerCase();
  const last = conversation?.last_occurred_at || conversation?.last_message_at || conversation?.sort_at || "";
  const lastInbound = conversation?.last_inbound_occurred_at || (lastDirection === "inbound" ? last : "");
  if (!lastInbound) return lastDirection === "outbound";
  const dealt = conversation?.dealt_with_at || "";
  if (dealt && dealt >= lastInbound) return true;
  return false;
}

function setContactNameEditor(visible, participant = currentDirectParticipant()) {
  if (!participant || !visible) {
    closeInlineContactNameEditor();
    closeContactNameModal();
    return;
  }
  state.contactNameParticipantPhone = participant.phone_number;
  if (!isDesktopLayout() || state.currentConversation?.kind === "group") {
    openContactNameModal(participant);
    return;
  }
  closeContactNameModal();
  state.contactNameParticipantPhone = participant.phone_number;
  state.contactNameEditingConversationId = Number(state.currentConversation?.id) || null;
  els.contactNameInput.value = participantSavedName(participant);
  els.contactNameForm.classList.remove("hidden");
  els.contactNameInput.focus();
  els.contactNameInput.select();
}

function openContactRename(participant = currentDirectParticipant()) {
  if (!participant?.phone_number) participant = currentDirectParticipant();
  if (!participant) return;
  setContactNameEditor(true, participant);
}

function setGroupNameEditor(visible) {
  const conversation = state.currentConversation;
  if (!visible || conversation?.kind !== "group") {
    state.groupNameEditingConversationId = null;
    els.groupNameForm.classList.add("hidden");
    return;
  }
  setContactNameEditor(false);
  state.groupNameEditingConversationId = Number(conversation.id);
  els.groupNameInput.value = String(conversation.custom_title || "");
  els.groupNameClear.hidden = !conversation.custom_title;
  els.groupNameForm.classList.remove("hidden");
  els.groupNameInput.focus();
  els.groupNameInput.select();
}

function activeIdentity() {
  const phone = els.fromNumber.value;
  return state.bootstrap?.identities?.find((identity) => identity.phone_number === phone);
}

function activeIdentityPhones() {
  return new Set((state.bootstrap?.identities || []).filter((identity) => identity.is_active).map((identity) => identity.phone_number));
}

function limitedAssignmentsForPhone(phone) {
  if (isLimitedUser() || !phone) return [];
  return (state.bootstrap?.limited_assignments || []).filter(
    (assignment) => assignment.phone_number === phone,
  );
}

function uniqueLimitedAssignments(assignments) {
  const seen = new Set();
  return assignments.filter((assignment) => {
    const key = `${assignment.user_id || assignment.username}|${assignment.phone_number}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function limitedAssignmentsForRecord(record) {
  if (!record || isLimitedUser()) return [];
  const direction = record.direction || record.last_direction;
  const fromNumber = record.from_number || record.last_from_number;
  const toNumbers = record.to_numbers || record.last_to_numbers || [];
  const candidatePhones =
    direction === "outbound"
      ? [fromNumber]
      : direction === "inbound"
        ? toNumbers
        : [fromNumber, ...toNumbers];
  return uniqueLimitedAssignments(
    [...new Set(candidatePhones.filter(Boolean))].flatMap(limitedAssignmentsForPhone),
  );
}

function limitedAssignmentsForConversation(conversation) {
  const messageAssignments = limitedAssignmentsForRecord(conversation);
  if (messageAssignments.length) return messageAssignments;
  return uniqueLimitedAssignments(
    (conversation?.participants || [])
      .filter((participant) => participant.role === "self")
      .flatMap((participant) => limitedAssignmentsForPhone(participant.phone_number)),
  );
}

function limitedAssignmentLabel(assignments) {
  const users = [...new Set(assignments.map((assignment) => assignment.username).filter(Boolean))].join(", ");
  return users ? t("users.assignment_badge", { users }) : "";
}

function limitedAssignmentBadgeHtml(assignments, extraClass = "") {
  const label = limitedAssignmentLabel(assignments);
  if (!label) return "";
  const details = assignments
    .map((assignment) => `${assignment.username} · ${phoneDisplay(assignment.phone_number)}`)
    .join(", ");
  return `<span class="limited-assignment-badge ${escapeHtml(extraClass)}" title="${escapeHtml(
    t("users.assignment_title", { users: details }),
  )}">${escapeHtml(label)}</span>`;
}

function fromNumberOptionsHtml() {
  return (state.bootstrap?.identities || [])
    .filter((identity) => identity.is_active)
    .map((identity) => {
      const assignmentLabel = limitedAssignmentLabel(limitedAssignmentsForPhone(identity.phone_number));
      return `<option value="${escapeHtml(identity.phone_number)}">${escapeHtml(identity.label)} · ${escapeHtml(
        phoneDisplay(identity.phone_number),
      )}${assignmentLabel ? ` — ${escapeHtml(assignmentLabel)}` : ""}</option>`;
    })
    .join("");
}

function selectFromNumber(phone) {
  if (!phone) return;
  const activePhones = activeIdentityPhones();
  if (activePhones.has(phone)) {
    els.fromNumber.value = phone;
    if (els.recipientFromNumber) {
      els.recipientFromNumber.value = phone;
    }
  }
}

function preferredReplyIdentity(conversation = state.currentConversation, messages = state.messages) {
  const activePhones = activeIdentityPhones();
  if (!activePhones.size) return "";
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.direction !== "inbound") continue;
    for (const phone of message.to_numbers || []) {
      if (activePhones.has(phone)) return phone;
    }
  }
  const selfParticipant = (conversation?.participants || []).find(
    (participant) => participant.role === "self" && activePhones.has(participant.phone_number),
  );
  if (selfParticipant) return selfParticipant.phone_number;
  if (activePhones.has(els.fromNumber.value)) return els.fromNumber.value;
  return state.bootstrap?.default_identity || [...activePhones][0] || "";
}

function renderBootstrap({ forceIdentities = false } = {}) {
  const stats = state.bootstrap.stats || {};
  const previousFromNumber = els.fromNumber.value;
  const showSummaryStats = !isLimitedUser() && settingBool("behavior.show_summary_stats", true);
  document.body.classList.toggle("limited-user", isLimitedUser());
  if (els.addIdentityButton) els.addIdentityButton.hidden = isLimitedUser();
  if (els.syncContactsButton) els.syncContactsButton.hidden = isLimitedUser();
  if (els.syncPhoneContactsButton && isLimitedUser()) els.syncPhoneContactsButton.hidden = true;
  els.settingsButton.title = isLimitedUser() ? t("preferences.title") : t("settings.title");
  els.settingsButton.setAttribute("aria-label", els.settingsButton.title);
  els.statStrip.hidden = !showSummaryStats;
  els.statStrip.innerHTML = showSummaryStats
    ? [
        [t("stats.threads"), stats.conversations],
        [t("stats.texts"), stats.messages],
        [t("stats.media"), stats.attachments],
        [t("stats.people"), stats.contacts],
      ]
        .map(
          ([label, value]) => `
            <button class="stat" type="button" aria-label="${escapeHtml(`${t("stats.title")}: ${label}`)}">
              <strong>${escapeHtml(value ?? 0)}</strong>
              <span>${escapeHtml(label)}</span>
            </button>`,
        )
        .join("")
    : "";

  const fromOptions = fromNumberOptionsHtml();
  els.fromNumber.innerHTML = fromOptions;
  if (els.recipientFromNumber) {
    els.recipientFromNumber.innerHTML = fromOptions;
  }
  renderFaxFromOptions();
  selectFromNumber(previousFromNumber || preferredReplyIdentity());

  if (!forceIdentities && hasDirtyIdentityChanges()) {
    updateIdentityDirtyStates();
  } else {
    renderIdentities();
  }
  renderCategoryTabs();
}

function renderCategoryTabs() {
  const hiddenCount = state.bootstrap?.stats?.hidden_conversations ?? 0;
  const unreadCount = state.bootstrap?.stats?.unread_conversations ?? 0;
  updateDocumentTitle();
  els.categoryTabs.forEach((tab) => {
    const active = tab.dataset.category === state.conversationCategory;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
    tab.setAttribute("role", "tab");
    if (tab.dataset.category === "drafts") {
      tab.title = t("category.drafts");
      tab.setAttribute("aria-label", tab.title);
    } else if (tab.dataset.category === "hidden") {
      tab.textContent = t("category.hidden_count", { count: hiddenCount });
    } else if (tab.dataset.category === "unread") {
      tab.textContent = t("category.unread_count", { count: unreadCount });
    } else {
      tab.textContent = t("category.inbox");
    }
  });
}

function conversationListMatchesCurrentFilters() {
  return (
    state.loadedConversationCategory === state.conversationCategory &&
    state.loadedConversationSearchQuery === (els.conversationSearch.value || "").trim()
  );
}

function updateConversationSearchClear() {
  els.conversationSearchClear.hidden = !els.conversationSearch.value;
}

function scheduleConversationSearchLoad() {
  clearTimeout(state.searchTimer);
  state.searchTimer = null;
  // Invalidate old pages as soon as the input changes, including during the
  // debounce window. Their rows and pagination cursor belong to old filters.
  state.conversationRequestSeq += 1;
  state.isLoadingConversations = false;
  state.loadingConversationSearchQuery = "";
  state.loadedConversationCategory = null;
  state.conversations = [];
  state.hasMoreConversations = true;
  updateConversationSearchClear();
  state.pendingConversationSearch = Boolean(els.conversationSearch.value.trim());
  renderConversations();
  const reload = () => {
    state.searchTimer = null;
    loadConversations({ append: false }).catch((error) => toast(error.message));
  };
  if (state.pendingConversationSearch) {
    state.searchTimer = setTimeout(reload, 180);
  } else {
    reload();
  }
}

function clearConversationSearch({ focus = false } = {}) {
  if (!els.conversationSearch.value && conversationListMatchesCurrentFilters()) {
    updateConversationSearchClear();
    if (focus) els.conversationSearch.focus();
    return false;
  }
  els.conversationSearch.value = "";
  scheduleConversationSearchLoad();
  if (focus) els.conversationSearch.focus();
  return true;
}

function identitySnapshotFromIdentity(identity = {}) {
  return {
    label: String(identity.label || ""),
    color: String(identity.color || "").toLowerCase(),
    autoreply_enabled: Boolean(identity.autoreply_enabled),
    autoreply_message: String(identity.autoreply_message || ""),
    autoreply_cooldown_hours: String(Number(identity.autoreply_cooldown_hours) || 24),
    voice_forwarding_enabled: Boolean(identity.voice_forwarding_enabled),
    voice_forward_to_number: String(identity.voice_forward_to_number || ""),
    voice_forward_timeout_seconds: String(Number(identity.voice_forward_timeout_seconds) || 20),
    voice_voicemail_enabled: identity.voice_voicemail_enabled === false ? false : true,
    voice_voicemail_greeting: String(identity.voice_voicemail_greeting || ""),
    voice_voicemail_greeting_media_url: String(identity.voice_voicemail_greeting_media_url || ""),
    is_default: Boolean(identity.is_default),
  };
}

function identitySnapshotFromCard(card) {
  return {
    label: card.querySelector(".identity-label")?.value || "",
    color: String(card.querySelector(".identity-color")?.value || "").toLowerCase(),
    autoreply_enabled: Boolean(card.querySelector(".identity-autoreply-enabled")?.checked),
    autoreply_message: card.querySelector(".identity-autoreply-message")?.value || "",
    autoreply_cooldown_hours: String(Number(card.querySelector(".identity-autoreply-cooldown-hours")?.value) || 24),
    voice_forwarding_enabled: Boolean(card.querySelector(".identity-voice-forwarding-enabled")?.checked),
    voice_forward_to_number: card.querySelector(".identity-voice-forward-to")?.value || "",
    voice_forward_timeout_seconds: String(Number(card.querySelector(".identity-voice-forward-timeout")?.value) || 20),
    voice_voicemail_enabled: Boolean(card.querySelector(".identity-voice-voicemail-enabled")?.checked),
    voice_voicemail_greeting: card.querySelector(".identity-voice-greeting")?.value || "",
    voice_voicemail_greeting_media_url: card.querySelector(".identity-voice-greeting-media-url")?.value || "",
    is_default: Boolean(card.querySelector(".identity-default-from")?.checked),
  };
}

function isIdentityCardDirty(card) {
  if (!card?.dataset?.id) return false;
  const identity = (state.bootstrap?.identities || []).find((item) => String(item.id) === String(card.dataset.id));
  if (!identity) return false;
  return JSON.stringify(identitySnapshotFromCard(card)) !== JSON.stringify(identitySnapshotFromIdentity(identity));
}

function updateIdentityDirtyState(target) {
  const card = target?.closest?.(".identity-card");
  if (!card) return;
  card.classList.toggle("identity-dirty", isIdentityCardDirty(card));
}

function dirtyIdentityCards() {
  return [...els.identityList.querySelectorAll(".identity-card")].filter(isIdentityCardDirty);
}

function hasDirtyIdentityChanges() {
  return dirtyIdentityCards().length > 0;
}

function updateIdentityDirtyStates() {
  els.identityList.querySelectorAll(".identity-card").forEach((card) => {
    card.classList.toggle("identity-dirty", isIdentityCardDirty(card));
  });
}

function discardIdentityChanges() {
  renderIdentities();
}

function confirmDiscardIdentityChanges() {
  if (!hasDirtyIdentityChanges()) return true;
  if (!window.confirm(t("identities.discard_confirm"))) return false;
  discardIdentityChanges();
  return true;
}

function renderIdentities() {
  if (isLimitedUser()) {
    els.identityList.innerHTML = (state.bootstrap.identities || [])
      .map(
        (identity) => `
          <article class="identity-card limited-identity-card">
            <span class="swatch" style="background:${escapeHtml(identity.color)}"></span>
            <div class="identity-main"><strong>${escapeHtml(identity.label)}</strong></div>
            <div class="identity-meta"><div class="identity-phone">${escapeHtml(phoneDisplay(identity.phone_number))}</div></div>
          </article>`,
      )
      .join("");
    return;
  }
  els.identityList.innerHTML = (state.bootstrap.identities || [])
    .map(
      (identity) => {
        const assignmentBadge = limitedAssignmentBadgeHtml(
          limitedAssignmentsForPhone(identity.phone_number),
          "identity-assignment-badge",
        );
        const autoreplyEnabled = identity.autoreply_enabled ? "checked" : "";
        const autoreplyOpen = identity.autoreply_enabled ? "open" : "";
        const autoreplyStatus = identity.autoreply_enabled ? t("identities.autoreply_on") : t("identities.autoreply_off");
        const cooldown = Number(identity.autoreply_cooldown_hours) || 24;
        const voiceForwardingEnabled = Boolean(identity.voice_forwarding_enabled);
        const voiceVoicemailEnabled = identity.voice_voicemail_enabled === false ? false : true;
        const voiceForwarding = voiceForwardingEnabled ? "checked" : "";
        const voiceVoicemail = voiceVoicemailEnabled ? "checked" : "";
        const voiceForwardingStatus = voiceForwardingEnabled ? t("identities.autoreply_on") : t("identities.autoreply_off");
        const voiceVoicemailStatus = voiceVoicemailEnabled ? t("identities.autoreply_on") : t("identities.autoreply_off");
        const voiceTimeout = Number(identity.voice_forward_timeout_seconds) || 20;
        const voiceGreetingMediaUrl = identity.voice_voicemail_greeting_media_url || "";
        const defaultChecked = identity.is_default ? "checked" : "";
        return `
        <article class="identity-card ${identity.autoreply_enabled ? "autoreply-on" : ""}" data-id="${identity.id}">
          <label class="swatch color-swatch" style="background:${escapeHtml(identity.color)}" title="${escapeHtml(t("identities.color"))}">
            <input class="identity-color" type="color" value="${escapeHtml(identity.color)}" aria-label="${escapeHtml(t("identities.color"))}" />
          </label>
          <div class="identity-main">
            <input class="identity-label" value="${escapeHtml(identity.label)}" aria-label="${escapeHtml(t("identities.label"))}" />
          </div>
          <div class="identity-meta">
            <div class="identity-phone">${escapeHtml(phoneDisplay(identity.phone_number))}</div>
            ${assignmentBadge}
            <label class="identity-default-toggle">
              <input class="identity-default-from" name="identity-default-from" type="radio" ${defaultChecked} />
              <span>${escapeHtml(t("identities.default_from"))}</span>
            </label>
          </div>
          <button class="icon-button save-identity" title="${escapeHtml(t("common.save"))}" aria-label="${escapeHtml(t("common.save"))}">✓</button>
          <details class="identity-autoreply" ${autoreplyOpen}>
            <summary class="identity-autoreply-summary">
              <strong>${escapeHtml(t("identities.autoreply"))}</strong>
              <span class="identity-autoreply-status">${escapeHtml(autoreplyStatus)}</span>
            </summary>
            <div class="identity-autoreply-body">
              <label class="identity-autoreply-toggle">
                <input class="identity-autoreply-enabled" type="checkbox" ${autoreplyEnabled} />
                <span>${escapeHtml(t("identities.autoreply_enabled"))}</span>
              </label>
              <textarea
                class="identity-autoreply-message"
                rows="3"
                aria-label="${escapeHtml(t("identities.autoreply_message"))}"
                placeholder="${escapeHtml(t("identities.autoreply_placeholder"))}"
              >${escapeHtml(identity.autoreply_message || "")}</textarea>
              <label class="identity-autoreply-cooldown">
                <span>${escapeHtml(t("identities.autoreply_cooldown"))}</span>
                <input class="identity-autoreply-cooldown-hours" type="number" min="1" step="1" value="${escapeHtml(cooldown)}" />
              </label>
            </div>
          </details>
          <details class="identity-voice identity-call-forwarding ${voiceForwardingEnabled ? "voice-on" : ""}">
            <summary class="identity-autoreply-summary">
              <strong>${escapeHtml(t("voice.forwarding"))}</strong>
              <span class="identity-autoreply-status">${escapeHtml(voiceForwardingStatus)}</span>
            </summary>
            <div class="identity-voice-body">
              <label class="identity-autoreply-toggle">
                <input class="identity-voice-forwarding-enabled" type="checkbox" ${voiceForwarding} />
                <span>${escapeHtml(t("voice.forward_calls"))}</span>
              </label>
              <label class="identity-voice-field">
                <span>${escapeHtml(t("voice.forward_to"))}</span>
                <input class="identity-voice-forward-to" type="text" value="${escapeHtml(identity.voice_forward_to_number || "")}" placeholder="+15551234567 or sip:alice@example.com" />
              </label>
              <label class="identity-voice-field">
                <span>${escapeHtml(t("voice.forward_timeout"))}</span>
                <input class="identity-voice-forward-timeout" type="number" min="5" max="120" step="1" value="${escapeHtml(voiceTimeout)}" />
              </label>
            </div>
          </details>
          <details class="identity-voice identity-voicemail ${voiceVoicemailEnabled ? "voice-on" : ""}">
            <summary class="identity-autoreply-summary">
              <strong>${escapeHtml(t("voice.voicemail_heading"))}</strong>
              <span class="identity-autoreply-status">${escapeHtml(voiceVoicemailStatus)}</span>
            </summary>
            <div class="identity-voice-body">
              <label class="identity-autoreply-toggle">
                <input class="identity-voice-voicemail-enabled" type="checkbox" ${voiceVoicemail} />
                <span>${escapeHtml(t("voice.voicemail"))}</span>
              </label>
              <label class="identity-voice-field">
                <span>${escapeHtml(t("voice.greeting"))}</span>
                <textarea class="identity-voice-greeting" rows="2">${escapeHtml(identity.voice_voicemail_greeting || "")}</textarea>
              </label>
              <div class="identity-voice-field voice-greeting-upload-field">
                <span>${escapeHtml(t("voice.greeting_recording"))}</span>
                <input class="identity-voice-greeting-media-url" type="url" value="${escapeHtml(voiceGreetingMediaUrl)}" placeholder="https://example.com/greeting.mp3" />
                <div class="voice-upload-row">
                  <label class="small-button voice-greeting-upload-control">
                    <span>${escapeHtml(t("voice.upload_greeting"))}</span>
                    <input class="hidden-file-input identity-voice-greeting-file" type="file" accept="audio/*" />
                  </label>
                  ${voiceGreetingPreview(voiceGreetingMediaUrl)}
                </div>
              </div>
            </div>
          </details>
        </article>`;
      },
    )
    .join("");
}

function conversationListState() {
  return els.conversationList.firstElementChild?.dataset?.conversationState || "";
}

function renderConversationSearchLoadingState() {
  if (conversationListState() === "search-loading") {
    const loadingState = els.conversationList.firstElementChild;
    loadingState.setAttribute("aria-label", t("conversation.searching"));
    return;
  }
  els.conversationList.innerHTML = `
    <div class="conversation-search-state" data-conversation-state="search-loading" role="status" aria-live="polite" aria-label="${escapeHtml(t("conversation.searching"))}">
      <span class="typing-dots" aria-hidden="true"><span></span><span></span><span></span></span>
    </div>`;
}

function renderConversationSearchNoResultsState() {
  if (conversationListState() === "search-empty") {
    els.conversationList.firstElementChild.textContent = t("conversation.no_results");
    return;
  }
  els.conversationList.innerHTML = `<div class="conversation-search-state conversation-empty-state" data-conversation-state="search-empty">${escapeHtml(t("conversation.no_results"))}</div>`;
}

function visibleConversationRows() {
  if (state.conversationCategory !== "drafts") return state.conversations;
  const conversations = state.conversations.filter((conversation) => composerSnapshotHasContent(conversationDraftSnapshot(conversation)));
  const search = (els.conversationSearch?.value || "").trim().toLocaleLowerCase();
  const localRows = [];
  for (const [key, snapshot] of state.composerDraftsByRecipient) {
    if (!composerSnapshotHasContent(snapshot)) continue;
    const recipients = key.split("|");
    if (conversations.some((conversation) => composerDraftKey(
      (conversation.participants || []).filter((participant) => participant.role === "participant").map((participant) => participant.phone_number),
    ) === key)) continue;
    if (snapshot.conversationId) {
      // A new reply can be typed after the last draft was sent or discarded,
      // while that thread is absent from the server's last Drafts page.
      const conversation = Number(state.currentConversation?.id) === Number(snapshot.conversationId)
        ? state.currentConversation
        : state.threadCache.get(Number(snapshot.conversationId))?.conversation;
      if (conversation && (!search || `${conversation.title || ""} ${recipients.join(" ")} ${snapshot.text || ""}`.toLocaleLowerCase().includes(search))) {
        localRows.push(conversation);
      }
      continue;
    }
    const title = recipients.map((phone) => snapshot.recipientLabels?.[phone] || phoneDisplay(phone)).join(", ");
    if (search && !`${title} ${recipients.join(" ")} ${snapshot.text || ""}`.toLocaleLowerCase().includes(search)) continue;
    localRows.push({
      local_draft_key: key,
      title,
      kind: recipients.length > 1 ? "group" : "direct",
      participants: recipients.map((phone) => ({ role: "participant", phone_number: phone, display: snapshot.recipientLabels?.[phone] || phone })),
    });
  }
  return [...localRows, ...conversations];
}

function localDraftConversationIds() {
  return [...new Set([...state.composerDraftsByRecipient.values()]
    .filter(composerSnapshotHasContent)
    .map((snapshot) => Number(snapshot.conversationId))
    .filter((id) => Number.isInteger(id) && id > 0))];
}

function openLocalDraft(key) {
  const snapshot = state.composerDraftsByRecipient.get(key);
  if (!composerSnapshotHasContent(snapshot)) return;
  startNewConversation({ focusRecipient: false });
  state.recipientDraft = key.split("|");
  state.recipientDraftLabels = { ...snapshot.recipientLabels };
  restoreComposerSnapshot(snapshot, { onlyIfEmpty: false });
  renderThreadHeader();
  els.messageText.focus();
}

function renderConversations() {
  const searchQuery = (els.conversationSearch?.value || "").trim();
  const conversations = visibleConversationRows();
  const searchIsLoading =
    Boolean(searchQuery) &&
    (state.pendingConversationSearch || (state.isLoadingConversations && state.loadingConversationSearchQuery === searchQuery));
  if (searchIsLoading && !conversations.length) {
    renderConversationSearchLoadingState();
    return;
  }
  if (
    searchQuery &&
    !state.isLoadingConversations &&
    !state.pendingConversationSearch &&
    state.loadedConversationSearchQuery === searchQuery &&
    !conversations.length
  ) {
    renderConversationSearchNoResultsState();
    return;
  }
  if (state.conversationCategory === "drafts" && !conversations.length && !state.isLoadingConversations && !state.pendingConversationSearch) {
    els.conversationList.innerHTML = `<div class="conversation-search-state conversation-empty-state" data-conversation-state="drafts-empty">${escapeHtml(t("conversation.no_drafts"))}</div>`;
    return;
  }
  const items = conversations
    .map((conversation) => {
      const isActiveConversation = conversation.local_draft_key
        ? !state.currentConversationId && conversation.local_draft_key === composerDraftKey()
        : Number(conversation.id) === Number(state.currentConversationId);
      const active = isActiveConversation ? "active" : "";
      const isOpeningConversation = Number(conversation.id) === Number(state.pendingConversationId);
      const openingClass = isOpeningConversation ? "opening" : "";
      const selected = state.selectedConversationIds.has(Number(conversation.id));
      const selectedClass = selected ? "selected" : "";
      const selectingClass = state.selectedConversationIds.size ? "selecting" : "";
      const hasNewMessage = Boolean(conversation.needs_attention) && state.conversationCategory !== "hidden";
      const newMessageClass = hasNewMessage ? "new-message" : "";
      const title = conversation.title || t("conversation.unknown");
      const searchMatch = state.conversationCategory !== "drafts" && conversation.search_match?.type === "message" ? conversation.search_match : null;
      const draftPreview = composerDraftPreviewText(conversationDraftSnapshot(conversation));
      const showsDraftPreview = Boolean(draftPreview) && !searchMatch && (state.conversationCategory === "drafts" || !(isActiveConversation && composerHasFocusWithin()));
      const showsQueuedPreview = !showsDraftPreview && !searchMatch && conversation.last_status === "scheduled";
      const failedClass = conversation.last_status_kind === "failed" && !showsDraftPreview ? "failed-message" : "";
      const assignmentBadge = limitedAssignmentBadgeHtml(
        limitedAssignmentsForConversation(conversation),
        "conversation-assignment-badge",
      );
      const previewPrefix =
        !showsDraftPreview && (showsQueuedPreview || conversation.last_direction === "outbound")
          ? t("conversation.you")
          : "";
      const lastStatusLabel = localizedStatusLabel(conversation.last_status, conversation.last_status_label);
      const failedPreview =
        conversation.last_status_kind === "failed"
          ? t("conversation.failed", {
              detail: conversation.last_status_detail || lastStatusLabel || t("conversation.could_not_deliver"),
            })
          : "";
      const basePreview = failedPreview || messagePreviewText(conversation) || (lastStatusLabel ? lastStatusLabel : "");
      const preview = showsDraftPreview ? draftPreview : basePreview;
      const previewHtml = searchMatch
        ? renderHighlightedText(searchMatch.snippet || "", searchMatch.terms || [])
        : showsDraftPreview
          ? `<span class="conversation-draft-prefix">${escapeHtml(t("conversation.draft"))}</span>${escapeHtml(preview)}`
          : escapeHtml(previewPrefix + preview);
      const previewClass = searchMatch
        ? "conversation-preview conversation-search-preview"
        : `conversation-preview${showsDraftPreview ? " conversation-draft-preview" : ""}${
            showsQueuedPreview ? " conversation-queued-preview" : ""
          }`;
      return `
        <button class="conversation-item ${active} ${openingClass} ${selectedClass} ${selectingClass} ${newMessageClass} ${failedClass}" ${conversation.local_draft_key ? `data-draft-key="${escapeHtml(conversation.local_draft_key)}"` : `data-id="${conversation.id}"`} aria-pressed="${selected ? "true" : "false"}" aria-busy="${isOpeningConversation ? "true" : "false"}">
          <span class="avatar conversation-selector" role="checkbox" aria-checked="${selected ? "true" : "false"}" title="${escapeHtml(t("selection.actions"))}">
            ${conversationAvatarHtml(conversation, selected)}
          </span>
          <div class="conversation-copy">
            <div class="conversation-top">
              <span class="conversation-title"><strong>${escapeHtml(title)}</strong>${assignmentBadge}</span>
              <time>${escapeHtml(formatTime(conversation.last_occurred_at, true))}</time>
            </div>
            <div class="${previewClass}">${previewHtml}</div>
          </div>
        </button>`;
    })
    .join("");
  const status =
    state.isLoadingConversations && conversations.length
      ? `<div class="conversation-status">${escapeHtml(t("conversation.loading_more"))}</div>`
      : state.conversationCategory !== "drafts" && !state.hasMoreConversations && conversations.length
        ? `<div class="conversation-status">${escapeHtml(t("conversation.first_imported"))}</div>`
        : "";
  els.conversationList.innerHTML = items + status;
}

function renderConversationsPreservingScroll() {
  const previousScrollTop = els.conversationList.scrollTop;
  const focusedConversationId = Number(document.activeElement?.closest?.(".conversation-item")?.dataset.id);
  renderConversations();
  els.conversationList.scrollTop = previousScrollTop;
  if (focusedConversationId) focusConversationRow(focusedConversationId);
}

function selectedConversationIds() {
  return [...state.selectedConversationIds].filter((id) => Number.isFinite(id) && id > 0);
}

function updateSelectionToolbar() {
  const count = state.selectedConversationIds.size;
  document.body.classList.toggle("conversation-selecting", count > 0);
  els.selectionToolbar.classList.toggle("hidden", count === 0);
  els.selectionCount.textContent = t("selection.count", { count });
  syncNativePullRefreshEnabled();
}

function clearConversationSelection() {
  if (!state.selectedConversationIds.size) return;
  state.selectedConversationIds.clear();
  updateSelectionToolbar();
  renderConversationsPreservingScroll();
}

function toggleConversationSelection(id, selected) {
  const conversationId = Number(id);
  if (!conversationId) return;
  if (conversationId === Number(state.pendingConversationId)) return;
  const nextSelected = selected ?? !state.selectedConversationIds.has(conversationId);
  if (nextSelected) {
    state.selectedConversationIds.add(conversationId);
  } else {
    state.selectedConversationIds.delete(conversationId);
  }
  updateSelectionToolbar();
  renderConversationsPreservingScroll();
}

async function bulkConversationAction(action) {
  const ids = selectedConversationIds();
  if (!ids.length) {
    toast(t("selection.none"));
    return;
  }
  if (ids.includes(Number(state.pendingConversationId))) {
    cancelPendingConversationOpen();
  }
  const controls = [els.bulkReadButton, els.bulkUnreadButton, els.bulkHideButton, els.selectionCancelButton];
  controls.forEach((control) => {
    control.disabled = true;
  });
  try {
    const pendingReadPromises = ids.map((id) => state.readOnOpenPromises.get(id)).filter(Boolean);
    if (pendingReadPromises.length) await Promise.allSettled(pendingReadPromises);
    const payload = await api("/api/conversations/bulk", {
      method: "POST",
      body: JSON.stringify({ action, conversation_ids: ids }),
    });
    clearConversationSelection();
    state.bootstrap = await api("/api/bootstrap");
    applyRuntimeSettings();
    renderBootstrap();
    await loadConversations({ append: false });
    if (state.currentConversationId && ids.includes(state.currentConversationId) && action === "hide") {
      const next = state.conversations[0];
      if (next) {
        await openConversation(next.id);
      } else {
        startNewConversation();
      }
    } else if (state.currentConversationId) {
      await refreshCurrentConversationStatus();
    }
    toast(t("selection.updated", { count: payload.updated ?? ids.length }));
  } catch (error) {
    toast(error.message);
  } finally {
    controls.forEach((control) => {
      control.disabled = false;
    });
  }
}

function clearConversationPressTimer() {
  if (state.conversationPressTimer) {
    clearTimeout(state.conversationPressTimer);
    state.conversationPressTimer = null;
  }
  state.conversationPressTargetId = null;
}

async function hideConversationFromList(id) {
  const conversationId = Number(id);
  if (!conversationId) return;
  if (conversationId === Number(state.pendingConversationId)) {
    cancelPendingConversationOpen();
  }
  try {
    await api(`/api/conversations/${conversationId}/archive`, {
      method: "POST",
      body: JSON.stringify({ archived: true }),
    });
    state.conversations = state.conversations.filter((conversation) => conversation.id !== conversationId);
    state.selectedConversationIds.delete(conversationId);
    updateSelectionToolbar();
    renderConversationsPreservingScroll();
    state.bootstrap = await api("/api/bootstrap");
    applyRuntimeSettings();
    renderBootstrap();
    if (state.currentConversationId === conversationId) {
      const next = state.conversations[0];
      if (next) {
        await openConversation(next.id);
      } else {
        startNewConversation();
      }
    }
    toast(t("conversation.archived"));
  } catch (error) {
    toast(error.message);
  }
}

function resetConversationSwipe() {
  const swipe = state.conversationSwipe;
  if (swipe?.item) {
    swipe.item.style.transform = "";
    swipe.item.classList.remove("swiping");
  }
  state.conversationSwipe = null;
}

function beginConversationGesture(event) {
  const item = event.target.closest(".conversation-item");
  if (!item || event.button > 0 || event.target.closest("input, button:not(.conversation-item), textarea, select")) return;
  const id = Number(item.dataset.id);
  if (!id) return;
  clearConversationPressTimer();
  state.conversationPressTargetId = id;
  state.conversationPressTimer = window.setTimeout(() => {
    state.suppressConversationClickUntil = Date.now() + 500;
    toggleConversationSelection(id, true);
    clearConversationPressTimer();
  }, 520);
  if (event.pointerType === "touch" || !isDesktopLayout()) {
    state.conversationSwipe = {
      id,
      item,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      dragging: false,
    };
  }
}

function moveConversationGesture(event) {
  const swipe = state.conversationSwipe;
  if (!swipe || swipe.pointerId !== event.pointerId) return;
  const dx = event.clientX - swipe.startX;
  const dy = event.clientY - swipe.startY;
  swipe.dx = dx;
  if (!swipe.dragging && dx > 12 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    swipe.dragging = true;
    clearConversationPressTimer();
  }
  if (!swipe.dragging) {
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearConversationPressTimer();
    return;
  }
  event.preventDefault();
  const offset = clamp(dx, 0, 104);
  swipe.item.classList.add("swiping");
  swipe.item.style.transform = `translate3d(${offset}px, 0, 0)`;
}

function endConversationGesture(event) {
  clearConversationPressTimer();
  const swipe = state.conversationSwipe;
  if (!swipe || swipe.pointerId !== event.pointerId) return;
  const shouldHide = swipe.dragging && swipe.dx > 82;
  const id = swipe.id;
  resetConversationSwipe();
  if (shouldHide) {
    state.suppressConversationClickUntil = Date.now() + 500;
    hideConversationFromList(id);
  }
}

function scrollActiveConversationIntoView() {
  requestAnimationFrame(() => {
    const target =
      els.conversationList.querySelector(".conversation-item.opening") ||
      els.conversationList.querySelector(".conversation-item.active");
    target?.scrollIntoView({ block: "nearest" });
  });
}

function focusConversationRow(conversationId) {
  const id = Number(conversationId);
  if (!id) return false;
  const item = [...els.conversationList.querySelectorAll(".conversation-item")].find(
    (conversationItem) => Number(conversationItem.dataset.id) === id,
  );
  if (!item) return false;
  item.focus({ preventScroll: true });
  return true;
}

function focusPendingConversationRow() {
  if (!state.pendingConversationShouldReceiveFocus || !state.pendingConversationId) return false;
  const activeElement = document.activeElement;
  const focusedConversationId = Number(activeElement?.closest?.(".conversation-item")?.dataset.id);
  const focusIsAvailable =
    !activeElement ||
    activeElement === document.body ||
    activeElement === document.documentElement ||
    focusedConversationId === Number(state.pendingConversationId);
  if (!focusIsAvailable) {
    state.pendingConversationShouldReceiveFocus = false;
    return false;
  }
  return focusConversationRow(state.pendingConversationId);
}

function restoreConversationSwitchFocus(conversationId, fallbackConversationId = null) {
  if (!state.pendingConversationShouldReceiveFocus) return false;
  const activeElement = document.activeElement;
  const focusedConversationId = Number(activeElement?.closest?.(".conversation-item")?.dataset.id);
  const allowedConversationIds = new Set(
    [conversationId, fallbackConversationId].map(Number).filter(Boolean),
  );
  const focusIsAvailable =
    !activeElement ||
    activeElement === document.body ||
    activeElement === document.documentElement ||
    allowedConversationIds.has(focusedConversationId);
  if (!focusIsAvailable) {
    state.pendingConversationShouldReceiveFocus = false;
    return false;
  }
  const restored =
    focusConversationRow(conversationId) ||
    focusConversationRow(fallbackConversationId) ||
    (Number(conversationId) === Number(state.currentConversationId) &&
      (els.messages.focus({ preventScroll: true }) || document.activeElement === els.messages));
  state.pendingConversationShouldReceiveFocus = false;
  return Boolean(restored);
}

function mergeConversationIntoList(conversation) {
  if (!conversation?.id) return;
  const index = state.conversations.findIndex((item) => item.id === conversation.id);
  if (index >= 0) {
    state.conversations[index] = { ...state.conversations[index], ...conversation };
  }
}

function messagesWithParticipantMetadata(messages = [], conversation = null) {
  const participantsByPhone = new Map(
    (conversation?.participants || [])
      .filter((participant) => participant.role === "participant" && participant.phone_number)
      .map((participant) => [participant.phone_number, participant]),
  );
  if (!participantsByPhone.size) return messages;
  return messages.map((message) => {
    const participant = participantsByPhone.get(message.from_number);
    if (!participant) return message;
    const fromDisplay = String(participant.display || "").trim() || phoneDisplay(participant.phone_number);
    const participantColorValue = String(participant.color || "").trim().toLowerCase();
    const senderColor =
      message.direction === "inbound" && /^#[0-9a-f]{6}$/.test(participantColorValue)
        ? participantColorValue
        : message.sender_color;
    if (message.from_display === fromDisplay && message.sender_color === senderColor) return message;
    return { ...message, from_display: fromDisplay, sender_color: senderColor };
  });
}

function mergeThreadConversationFreshnessIntoList(conversation) {
  if (!conversation?.id) return;
  const update = { id: Number(conversation.id) };
  [
    "last_direction",
    "last_occurred_at",
    "last_inbound_occurred_at",
    "last_message_at",
    "sort_at",
    "dealt_with_at",
    "manual_unread_at",
    "needs_attention",
    "is_archived",
    "updated_at",
    "shared_draft",
  ].forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(conversation, key)) update[key] = conversation[key];
  });
  mergeConversationIntoList(update);
}

function mergeConversationIntoLoadedState(conversation) {
  if (!conversation?.id) return false;
  const conversationId = Number(conversation.id);
  const update = { ...conversation, id: conversationId };
  if (state.currentConversationId === conversationId) {
    const currentBase = Number(state.currentConversation?.id) === conversationId ? state.currentConversation : {};
    state.currentConversation = { ...currentBase, ...update };
    state.messages = messagesWithParticipantMetadata(state.messages, state.currentConversation);
  }
  mergeConversationIntoList(update);
  const cached = state.threadCache.get(conversationId);
  if (cached) {
    const cachedConversation = { ...cached.conversation, ...update };
    state.threadCache.set(conversationId, {
      ...cached,
      conversation: { ...cached.conversation, ...update },
      messages: messagesWithParticipantMetadata(cached.messages, cachedConversation),
    });
  }
  return state.currentConversationId === conversationId;
}

function markLoadedConversationRead(conversationId) {
  const id = Number(conversationId);
  if (!id) return;
  const mark = (conversation) => {
    if (!conversation || Number(conversation.id) !== id) return conversation;
    return {
      ...conversation,
      dealt_with_at:
        conversation.last_occurred_at ||
        conversation.last_message_at ||
        conversation.sort_at ||
        conversation.dealt_with_at ||
        "",
      manual_unread_at: null,
      needs_attention: 0,
    };
  };
  state.currentConversation = mark(state.currentConversation);
  state.conversations = state.conversations.map(mark);
}

function conversationReadPatch(conversation) {
  return {
    id: Number(conversation?.id) || null,
    dealt_with_at: conversation?.dealt_with_at || null,
    manual_unread_at: conversation?.manual_unread_at || null,
  };
}

function applyConversationReadPatch(conversation, patch) {
  if (!conversation || !patch) return conversation;
  const dealtWithAt = patch.dealt_with_at || null;
  const manualUnreadAt = patch.manual_unread_at || null;
  const lastDirection = String(conversation.last_direction || "").toLowerCase();
  const lastOccurredAt =
    conversation.last_occurred_at || conversation.last_message_at || conversation.sort_at || "";
  const lastInboundOccurredAt =
    conversation.last_inbound_occurred_at || (lastDirection === "inbound" ? lastOccurredAt : "");
  const needsAttention = manualUnreadAt
    ? 1
    : Number(Boolean(lastInboundOccurredAt) && (!dealtWithAt || lastInboundOccurredAt > dealtWithAt));
  return {
    ...conversation,
    dealt_with_at: dealtWithAt,
    manual_unread_at: manualUnreadAt,
    needs_attention: needsAttention,
  };
}

function mergeConversationReadPatchIntoLoadedState(conversationId, patch) {
  const id = Number(conversationId);
  if (!id || !patch) return false;
  const isCurrent = Number(state.currentConversationId) === id;
  if (isCurrent && Number(state.currentConversation?.id) === id) {
    state.currentConversation = applyConversationReadPatch(state.currentConversation, patch);
  }
  state.conversations = state.conversations.map((conversation) =>
    Number(conversation.id) === id ? applyConversationReadPatch(conversation, patch) : conversation,
  );
  const cached = state.threadCache.get(id);
  if (cached?.conversation) {
    state.threadCache.set(id, {
      ...cached,
      conversation: applyConversationReadPatch(cached.conversation, patch),
    });
  }
  return isCurrent;
}

function applyIdentityToLoadedState(identity) {
  if (!identity?.phone_number) return;
  state.messages = state.messages.map((message) => {
    if (message.from_number !== identity.phone_number) return message;
    return {
      ...message,
      from_display: identity.label || message.from_display,
      identity_label: identity.label,
      identity_color: identity.color,
    };
  });
  const updateParticipants = (conversation) => {
    if (!conversation?.participants) return conversation;
    return {
      ...conversation,
      participants: conversation.participants.map((participant) =>
        participant.phone_number === identity.phone_number
          ? { ...participant, display: identity.label || participant.display, color: identity.color }
          : participant,
      ),
    };
  };
  state.currentConversation = updateParticipants(state.currentConversation);
  state.conversations = state.conversations.map(updateParticipants);
}

function renderRecipientDraft() {
  els.recipientChips.innerHTML = state.recipientDraft
    .map(
      (phone) => `
        <span class="chip" title="${escapeHtml(phoneDisplay(phone))}">
          <span>${escapeHtml(draftRecipientDisplay(phone))}</span>
          <button data-remove-recipient="${escapeHtml(phone)}" title="${escapeHtml(t("common.remove"))}" aria-label="${escapeHtml(t("common.remove"))}">×</button>
        </span>`,
    )
    .join("");
}

function renderArchiveButton(archived = false) {
  const label = archived ? t("conversation.unhide") : t("conversation.hide");
  els.archiveButton.textContent = archived ? "↩" : "×";
  els.archiveButton.title = label;
  els.archiveButton.setAttribute("aria-label", label);
  els.archiveButton.classList.toggle("danger-button", !archived);
  els.archiveButton.classList.toggle("unarchive-button", archived);
}

function renderReadStateButton(conversation) {
  const hasConversation = Boolean(conversation);
  const isUnread = hasConversation && !conversationIsRead(conversation);
  const mutationPending = hasConversation && state.conversationReadMutationIds.has(Number(conversation.id));
  const renderedWatermarkReady =
    hasConversation &&
    Number(state.renderedInboundConversationId) === Number(conversation.id) &&
    state.renderedInboundWatermarkReady;
  const label = !hasConversation ? t("conversation.read") : isUnread ? t("conversation.mark_read") : t("conversation.mark_unread");
  els.dealtButton.disabled = !hasConversation || mutationPending || (isUnread && !renderedWatermarkReady);
  els.dealtButton.classList.toggle("is-pending", mutationPending);
  els.dealtButton.title = label;
  els.dealtButton.setAttribute("aria-label", label);
  els.dealtButton.setAttribute("aria-pressed", isUnread ? "true" : "false");
  els.dealtButton.classList.toggle("is-unread", isUnread);
  els.dealtButton.classList.toggle("is-read", hasConversation && !isUnread);
  if (!els.dealtButton.querySelector(".read-state-light")) {
    els.dealtButton.innerHTML = `<span class="read-state-light" aria-hidden="true"></span>`;
  }
}

function clearRecipientSuggestions() {
  state.recipientSuggestionSeq += 1;
  state.recipientSuggestions = [];
  state.recipientSuggestionIndex = -1;
  els.recipientSuggestions.innerHTML = "";
  els.recipientSuggestions.classList.add("hidden");
  els.recipientInput.setAttribute("aria-expanded", "false");
  els.recipientInput.removeAttribute("aria-activedescendant");
}

function renderRecipientSuggestions() {
  if (!state.recipientSuggestions.length) {
    clearRecipientSuggestions();
    return;
  }
  els.recipientSuggestions.innerHTML = state.recipientSuggestions
    .map((contact, index) => {
      const active = index === state.recipientSuggestionIndex;
      const isManual = contact.kind === "manual";
      const label = !isManual && contact.label ? ` ${contact.label}` : "";
      const title = isManual ? t("recipient.text_number", { number: contact.phone_display }) : contact.display_name;
      const detail = isManual ? "" : `${contact.phone_display}${label}`;
      return `
        <button
          class="recipient-suggestion ${isManual ? "manual-recipient" : ""} ${active ? "active" : ""}"
          id="recipient-suggestion-${index}"
          role="option"
          type="button"
          aria-selected="${active ? "true" : "false"}"
          data-suggestion-index="${index}"
        >
          <strong>${escapeHtml(title)}</strong>
          ${detail ? `<span>${escapeHtml(detail)}</span>` : ""}
        </button>`;
    })
    .join("");
  els.recipientSuggestions.classList.remove("hidden");
  els.recipientInput.setAttribute("aria-expanded", "true");
  if (state.recipientSuggestionIndex >= 0) {
    els.recipientInput.setAttribute("aria-activedescendant", `recipient-suggestion-${state.recipientSuggestionIndex}`);
  } else {
    els.recipientInput.removeAttribute("aria-activedescendant");
  }
}

function moveRecipientSuggestion(delta) {
  if (!state.recipientSuggestions.length) return;
  const count = state.recipientSuggestions.length;
  state.recipientSuggestionIndex = (state.recipientSuggestionIndex + delta + count) % count;
  renderRecipientSuggestions();
}

function chooseRecipientSuggestion(index = state.recipientSuggestionIndex) {
  const contact = state.recipientSuggestions[index];
  if (!contact) return false;
  addRecipient(contact.phone_number, contact.kind === "manual" ? "" : contact.display_name);
  return true;
}

async function searchRecipientSuggestions() {
  const term = els.recipientInput.value.trim();
  if (state.currentConversation || !term) {
    clearRecipientSuggestions();
    return;
  }
  const seq = ++state.recipientSuggestionSeq;
  const manualPhone = pendingRecipientPhone();
  const manualSuggestion =
    manualPhone && !state.recipientDraft.includes(manualPhone)
      ? {
          kind: "manual",
          phone_number: manualPhone,
          phone_display: phoneDisplay(manualPhone),
          display_name: "",
          label: "",
        }
      : null;
  try {
    const payload = await api(`/api/contacts?q=${encodeURIComponent(term)}`);
    if (seq !== state.recipientSuggestionSeq) return;
    const selected = new Set(state.recipientDraft);
    const seen = new Set();
    if (manualSuggestion) seen.add(manualSuggestion.phone_number);
    const contactSuggestions = (payload.contacts || []).filter((contact) => {
      if (!contact.phone_number || selected.has(contact.phone_number) || seen.has(contact.phone_number)) return false;
      seen.add(contact.phone_number);
      return true;
    });
    state.recipientSuggestions = manualSuggestion ? [manualSuggestion, ...contactSuggestions] : contactSuggestions;
    state.recipientSuggestionIndex = state.recipientSuggestions.length ? 0 : -1;
    renderRecipientSuggestions();
  } catch (error) {
    if (manualSuggestion && seq === state.recipientSuggestionSeq) {
      state.recipientSuggestions = [manualSuggestion];
      state.recipientSuggestionIndex = 0;
      renderRecipientSuggestions();
      return;
    }
    clearRecipientSuggestions();
    toast(error.message);
  }
}

function renderThreadHeader() {
  renderSharedDraft();
  if (!state.currentConversation) {
    els.threadKind.textContent = t("thread.new");
    els.threadTitle.textContent = t("conversation.new");
    els.threadTitle.classList.remove("thread-title-clickable");
    els.threadTitle.classList.remove("thread-title-group");
    els.threadTitle.removeAttribute("role");
    els.threadTitle.removeAttribute("tabindex");
    els.threadTitle.removeAttribute("title");
    els.participantLine.textContent = "";
    renderBranchReference(null);
    els.contactNameToggle.hidden = true;
    els.groupNameToggle.hidden = true;
    updateParticipantRowVisibility();
    setContactNameEditor(false);
    setGroupNameEditor(false);
    els.recipientBar.classList.remove("hidden");
    els.threadPane.classList.add("recipients-visible");
    els.archiveButton.disabled = true;
    renderReadStateButton(null);
    renderArchiveButton(false);
    renderRecipientDraft();
    return;
  }
  const conversation = state.currentConversation;
  if (
    state.contactNameEditingConversationId &&
    state.contactNameEditingConversationId !== Number(conversation.id)
  ) {
    setContactNameEditor(false);
  }
  if (
    state.groupNameEditingConversationId &&
    state.groupNameEditingConversationId !== Number(conversation.id)
  ) {
    setGroupNameEditor(false);
  }
  const archived = Boolean(conversation.is_archived);
  const participants = (conversation.participants || []).filter((p) => p.role === "participant");
  const customTitle = String(conversation.custom_title || "").trim();
  els.threadKind.textContent = conversation.kind === "group" ? t("thread.group") : t("thread.direct");
  if (conversation.kind === "group" && customTitle) {
    els.threadTitle.textContent = customTitle;
  } else if (conversation.kind === "group" && participants.length) {
    els.threadTitle.innerHTML = groupTitleHtml(participants);
  } else {
    els.threadTitle.textContent = conversation.title || t("thread.conversation");
  }
  els.participantLine.replaceChildren();
  const participant = currentDirectParticipant(conversation);
  if (conversation.kind === "group" && participants.length) {
    els.participantLine.innerHTML = groupParticipantLineHtml(participants, {
      showMemberNames: Boolean(customTitle),
    });
  } else if (participant && participantSavedName(participant)) {
    els.participantLine.textContent = phoneDisplay(participant.phone_number);
  }
  els.threadTitle.classList.toggle("thread-title-group", conversation.kind === "group" && participants.length > 0);
  els.threadTitle.classList.toggle("thread-title-clickable", Boolean(participant));
  if (participant) {
    els.threadTitle.setAttribute("role", "button");
    els.threadTitle.setAttribute("tabindex", "0");
    els.threadTitle.title = t("contact.rename");
  } else {
    els.threadTitle.removeAttribute("role");
    els.threadTitle.removeAttribute("tabindex");
    els.threadTitle.removeAttribute("title");
  }
  els.contactNameToggle.hidden = !participant || Boolean(participantSavedName(participant));
  els.contactNameToggle.textContent = t("contact.name");
  els.groupNameToggle.hidden = conversation.kind !== "group";
  els.groupNameToggle.textContent = customTitle ? t("group.rename") : t("group.name");
  renderBranchReference(conversation);
  updateParticipantRowVisibility();
  if (!participant) {
    els.contactNameForm.classList.add("hidden");
  }
  if (conversation.kind !== "group") {
    els.groupNameForm.classList.add("hidden");
  }
  els.recipientBar.classList.add("hidden");
  els.threadPane.classList.remove("recipients-visible");
  els.archiveButton.disabled = false;
  renderReadStateButton(conversation);
  renderArchiveButton(archived);
}

function mediaUrl(attachment) {
  if (attachment.local_path) {
    const filename = attachment.local_path.split("/").pop();
    if (attachment.source === "upload") {
      return `/uploads/${encodeURIComponent(filename)}`;
    }
    return `/media/${encodeURIComponent(filename)}`;
  }
  return attachment.remote_url;
}

function isImageAttachment(attachment, url) {
  const contentType = attachment.content_type || "";
  return contentType.startsWith("image/") || /\.(avif|gif|heic|heif|jpe?g|png|webp)(\?.*)?$/i.test(url || "");
}

function isPdfAttachment(attachment, url) {
  const contentType = (attachment.content_type || "").split(";", 1)[0].trim().toLowerCase();
  return contentType === "application/pdf" || /\.pdf([?#].*)?$/i.test(url || attachment.filename || "");
}

function isAudioAttachment(attachment, url) {
  const contentType = (attachment.content_type || "").split(";", 1)[0].trim().toLowerCase();
  return contentType.startsWith("audio/") || /\.(aac|flac|m4a|mp3|oga|ogg|opus|wav)([?#].*)?$/i.test(url || attachment.filename || "");
}

function pdfViewerUrl(url) {
  return `${url}${String(url).includes("#") ? "&" : "#"}toolbar=1&navpanes=0`;
}

function attachmentIngestionPlaceholder(attachment, url) {
  const status = String(attachment.ingestion_status || "").trim().toLowerCase();
  if (attachment.local_path || !status || status === "ready") return "";
  const failed = status === "failed";
  const contentType = String(attachment.content_type || "").toLowerCase();
  const sizeClass = isAudioAttachment(attachment, url)
    ? "audio"
    : isPdfAttachment(attachment, url)
      ? "pdf"
      : isImageAttachment(attachment, url) || contentType.startsWith("video/")
        ? "visual"
        : "file";
  const label = failed ? t("attachment.unavailable") : t("attachment.processing");
  return `<div class="attachment-ingestion-card ${sizeClass} ${failed ? "failed" : "processing"}" role="${failed ? "note" : "status"}" aria-label="${escapeHtml(label)}">
    <span class="attachment-ingestion-indicator" aria-hidden="true"></span>
    <span>${escapeHtml(label)}</span>
  </div>`;
}

function renderAttachment(attachment) {
  const url = mediaUrl(attachment);
  const ingestionPlaceholder = attachmentIngestionPlaceholder(attachment, url);
  if (ingestionPlaceholder) return ingestionPlaceholder;
  if (!url) return "";
  const contentType = attachment.content_type || "";
  const mediaKey = escapeHtml(normalizedMediaKey(url));
  if (isImageAttachment(attachment, url)) {
    return `<a href="${escapeHtml(url)}" class="image-attachment" data-lightbox-src="${escapeHtml(url)}" target="_blank"><img src="${escapeHtml(url)}" alt="" loading="lazy" decoding="async" /></a>`;
  }
  if (contentType.startsWith("video/")) {
    return `<video src="${escapeHtml(url)}" data-media-key="${mediaKey}" controls preload="none"></video>`;
  }
  if (isAudioAttachment(attachment, url)) {
    return `<audio src="${escapeHtml(url)}" data-media-key="${mediaKey}" controls preload="none"></audio>`;
  }
  if (isPdfAttachment(attachment, url)) {
    const filename = attachment.filename || t("attachment.pdf");
    const safeUrl = escapeHtml(url);
    const safeViewerUrl = escapeHtml(pdfViewerUrl(url));
    const safeFilename = escapeHtml(filename);
    return `<div class="pdf-attachment">
      <a class="pdf-attachment-link" href="${safeUrl}" target="_blank" rel="noopener">${safeFilename}</a>
      <iframe class="pdf-attachment-viewer" src="${safeViewerUrl}" title="${safeFilename}" loading="lazy"></iframe>
    </div>`;
  }
  return `<a class="attachment-link" href="${escapeHtml(url)}" target="_blank">${escapeHtml(
    attachment.filename || t("attachment.file"),
  )}</a>`;
}

function reactionActorName(reaction) {
  return (
    participantSavedName(participantByPhone(reaction.from_number)) ||
    reaction.from_display ||
    phoneDisplay(reaction.from_number) ||
    t("conversation.unknown")
  );
}

function reactionActorKey(reaction, index = 0) {
  return reaction.from_number || reaction.from_display || reaction.id || `reaction-${index}`;
}

function groupedReactions(reactions) {
  const latestByActor = new Map();
  reactions.forEach((reaction, index) => {
    latestByActor.set(reactionActorKey(reaction, index), reaction);
  });
  const groups = new Map();
  latestByActor.forEach((reaction) => {
    const icon = normalizeReactionIcon(reaction.icon) || cleanReactionText(reaction.icon);
    if (!icon) return;
    const key = icon;
    if (!groups.has(key)) groups.set(key, { icon, names: [] });
    const group = groups.get(key);
    const actorName = reactionActorName(reaction);
    if (!group.names.includes(actorName)) group.names.push(actorName);
  });
  return [...groups.values()].map((group) => ({ ...group, count: group.names.length }));
}

function reactionNamesLabel(names) {
  const cleaned = names.map((name) => String(name || "").trim()).filter(Boolean);
  if (!cleaned.length) return t("conversation.unknown");
  return cleaned.join(", ");
}

function reactionDetailLabel(group) {
  return `${reactionNamesLabel(group.names)} reacted ${group.icon}`;
}

function renderMessageReactions(message) {
  const reactions = message.inline_reactions || [];
  if (!reactions.length) return "";
  return `<div class="message-reactions">${groupedReactions(reactions)
    .map((group) => {
      const label = group.icon;
      const detailLabel = reactionDetailLabel(group);
      const count = group.count > 1 ? `<span class="message-reaction-count">${escapeHtml(group.count)}</span>` : "";
      return `<button class="message-reaction" type="button" title="${escapeHtml(detailLabel)}" aria-label="${escapeHtml(
        detailLabel,
      )}" data-reaction-detail="${escapeHtml(detailLabel)}">
        <span class="message-reaction-icon">${escapeHtml(label)}</span>
        ${count}
      </button>`;
    })
    .join("")}</div>`;
}

function reactionPreviewText(text) {
  const reaction = parseMessageReaction({ text, attachments: [] });
  return reaction ? t("message.reaction_preview", { icon: reaction.icon }) : text;
}

function isVoicemailMessage(message) {
  return String(message?.message_type || message?.last_message_type || "").toLowerCase() === "voicemail";
}

function isFaxMessage(message) {
  return String(message?.message_type || message?.last_message_type || "").toLowerCase() === "fax";
}

function messagePreviewText(conversation) {
  const text = reactionPreviewText(conversation.last_text) || "";
  if (isFaxMessage(conversation)) return text ? `${t("message.fax")}: ${text}` : t("message.fax");
  if (!isVoicemailMessage(conversation)) return text;
  return text ? `${t("message.voicemail")}: ${text}` : t("message.voicemail");
}

function conversationDraftSnapshot(conversation) {
  const recipients = (conversation?.participants || [])
    .filter((participant) => participant.role === "participant")
    .map((participant) => participant.phone_number);
  const key = composerDraftKey(recipients);
  const localDraft = key ? state.composerDraftsByRecipient.get(key) : null;
  return composerSnapshotHasContent(localDraft) ? localDraft : conversationSharedDraft(conversation);
}

function conversationSharedDraft(conversation) {
  const draft = conversation?.shared_draft;
  return draft && Number(draft.conversation_id) === Number(conversation.id) && draft.revision && String(draft.text || "").trim()
    ? draft
    : null;
}

function currentSharedDraft() {
  return Number(state.currentConversation?.id) === Number(state.currentConversationId)
    ? conversationSharedDraft(state.currentConversation)
    : null;
}

function renderSharedDraft() {
  if (!els.sharedDraft) return;
  const draft = currentSharedDraft();
  els.sharedDraft.classList.toggle("hidden", !draft);
  if (els.sharedDraftText.textContent !== (draft?.text || "")) {
    els.sharedDraftText.textContent = draft?.text || "";
  }
  if (!draft) return;
  const uploading = Boolean(state.mediaUploadProgress.length);
  const composerBusy = uploading || !composerIsEmpty();
  const discarding = state.sharedDraftDiscardingIds.has(Number(draft.conversation_id));
  els.sharedDraftTitle.textContent = t("shared_draft.title");
  els.sharedDraftNotice.textContent = t("shared_draft.notice");
  els.sharedDraftUse.textContent = t("shared_draft.use");
  els.sharedDraftUse.disabled = composerBusy || discarding || Boolean(state.pendingConversationId);
  els.sharedDraftDiscard.textContent = t("shared_draft.discard");
  els.sharedDraftDiscard.title = t("shared_draft.discard_title");
  els.sharedDraftDiscard.disabled = discarding || Boolean(state.pendingConversationId);
  els.sharedDraftHint.textContent = composerBusy ? t(uploading ? "upload.uploading" : "shared_draft.composer_busy") : "";
  els.sharedDraftHint.classList.toggle("hidden", !composerBusy);
}

function useSharedDraft() {
  if (state.pendingConversationId) return;
  const draft = currentSharedDraft();
  if (!draft) return;
  if (state.sharedDraftDiscardingIds.has(Number(draft.conversation_id))) return;
  if (!composerIsEmpty() || state.mediaUploadProgress.length) {
    toast(t(state.mediaUploadProgress.length ? "upload.uploading" : "shared_draft.composer_busy"));
    return;
  }
  restoreComposerSnapshot({ text: draft.text });
  showComposerError("");
  els.messageText.focus();
}

function clearDiscardedSharedDraft(conversationId, revision) {
  // A newer revision may have arrived while the deletion was in flight.
  const clear = (conversation) =>
    Number(conversation?.id) === conversationId && conversation?.shared_draft?.revision === revision
      ? { ...conversation, shared_draft: null }
      : conversation;
  state.currentConversation = clear(state.currentConversation);
  state.conversations = state.conversations.map(clear);
  const cached = state.threadCache.get(conversationId);
  if (cached) state.threadCache.set(conversationId, { ...cached, conversation: clear(cached.conversation) });
}

async function discardSharedDraft() {
  if (state.pendingConversationId) return;
  const draft = currentSharedDraft();
  if (!draft) return;
  const conversationId = Number(draft.conversation_id);
  if (state.sharedDraftDiscardingIds.has(conversationId)) return;
  state.sharedDraftDiscardingIds.add(conversationId);
  renderSharedDraft();
  try {
    await api(`/api/conversations/${conversationId}/draft/delete`, {
      method: "POST",
      body: JSON.stringify({ expected_revision: draft.revision }),
    });
    clearDiscardedSharedDraft(conversationId, draft.revision);
    renderConversationsPreservingScroll();
    toast(t("shared_draft.discarded"));
  } catch (error) {
    toast(error.message);
    // Reconcile a replaced revision without clearing this account's composer.
    pollForChanges({ force: true }).catch(() => {});
  } finally {
    state.sharedDraftDiscardingIds.delete(conversationId);
    renderSharedDraft();
  }
}

function composerDraftPreviewText(snapshot) {
  if (!composerSnapshotHasContent(snapshot)) return "";
  const text = reactionPreviewText(String(snapshot?.text || "").trim()) || "";
  return text || t("attachment.file");
}

function normalizedMediaKey(url) {
  const value = String(url || "");
  if (!value) return "";
  try {
    return new URL(value, window.location.href).href;
  } catch {
    return value;
  }
}

function mediaElementKey(element) {
  return element.dataset.mediaKey || normalizedMediaKey(element.currentSrc || element.getAttribute("src") || "");
}

function messageMediaIsPlaying() {
  return [...els.messages.querySelectorAll("audio, video")].some((element) => !element.paused && !element.ended);
}

function elementIndex(element, selector) {
  const parent = element.parentElement;
  if (!parent) return -1;
  return [...parent.querySelectorAll(selector)].indexOf(element);
}

function messageScrollAnchorKey(element) {
  const row = element.closest(".message-row[data-message-id]");
  if (row) {
    const messageId = row.dataset.messageId;
    const attachment = element.closest(".attachment-grid > *");
    if (attachment && row.contains(attachment)) {
      const index = elementIndex(attachment, ".attachment-grid > *");
      if (index >= 0) return `message:${messageId}:attachment:${index}`;
    }
    if (element.closest(".message-text")) return `message:${messageId}:text`;
    if (element.closest(".message-meta")) return `message:${messageId}:meta`;
    if (element.closest(".message-reactions")) return `message:${messageId}:reactions`;
    return `message:${messageId}:row`;
  }
  const dayDivider = element.closest(".day-divider");
  if (dayDivider) {
    const index = [...els.messages.querySelectorAll(".day-divider")].indexOf(dayDivider);
    if (index >= 0) return `day:${index}`;
  }
  const olderRow = element.closest(".older-row");
  if (olderRow) return "older";
  return "";
}

function resolveMessageScrollAnchor(key) {
  if (!key) return null;
  if (key === "older") return els.messages.querySelector(".older-row");
  if (key.startsWith("day:")) {
    return els.messages.querySelectorAll(".day-divider")[Number(key.slice(4))] || null;
  }
  const match = key.match(/^message:([^:]+):(row|text|meta|reactions|attachment(?::(\d+))?)$/);
  if (!match) return null;
  const [, messageId, kind, attachmentIndex] = match;
  const row = [...els.messages.querySelectorAll(".message-row[data-message-id]")].find(
    (item) => item.dataset.messageId === messageId,
  );
  if (!row) return null;
  if (kind === "row") return row;
  if (kind === "text") return row.querySelector(".message-text") || row;
  if (kind === "meta") return row.querySelector(".message-meta") || row;
  if (kind === "reactions") return row.querySelector(".message-reactions") || row;
  if (kind.startsWith("attachment")) {
    const index = Number(attachmentIndex || 0);
    return row.querySelectorAll(".attachment-grid > *")[index] || row.querySelector(".attachment-grid") || row;
  }
  return row;
}

function captureMessageScrollAnchor() {
  const viewport = els.messages.getBoundingClientRect();
  const anchorLine = viewport.top + Math.min(48, Math.max(8, viewport.height * 0.12));
  const candidates = [
    ...els.messages.querySelectorAll(
      ".attachment-grid > *, .message-text, .message-meta, .message-reactions, .message-row[data-message-id], .day-divider, .older-row",
    ),
  ];
  const visible = candidates
    .map((item) => ({ item, rect: item.getBoundingClientRect(), key: messageScrollAnchorKey(item) }))
    .filter(({ rect, key }) => key && rect.bottom >= viewport.top && rect.top <= viewport.bottom);
  const anchored =
    visible.find(({ rect }) => rect.top <= anchorLine && rect.bottom >= anchorLine) ||
    visible.sort((a, b) => Math.abs(a.rect.top - anchorLine) - Math.abs(b.rect.top - anchorLine))[0];
  if (!anchored) return null;
  return {
    key: anchored.key,
    offsetTop: anchored.rect.top - viewport.top,
  };
}

function scheduleMessageScrollAnchorCapture() {
  if (state.messageAnchorCaptureFrame !== null) return;
  const conversationId = state.currentConversationId;
  const renderGeneration = state.messageRenderGeneration;
  state.messageAnchorCaptureFrame = requestAnimationFrame(() => {
    state.messageAnchorCaptureFrame = null;
    if (
      conversationId !== state.currentConversationId ||
      renderGeneration !== state.messageRenderGeneration ||
      isNearMessageBottom()
    ) {
      return;
    }
    state.messageScrollAnchor = captureMessageScrollAnchor() || state.messageScrollAnchor;
  });
}

function captureFallbackMessageRowAnchor() {
  const viewport = els.messages.getBoundingClientRect();
  const row =
    [...els.messages.querySelectorAll(".message-row[data-message-id]")].find((item) => {
      const rect = item.getBoundingClientRect();
      return rect.bottom >= viewport.top && rect.top <= viewport.bottom;
    }) || els.messages.querySelector(".message-row[data-message-id]");
  if (!row) return null;
  return {
    key: `message:${row.dataset.messageId}:row`,
    offsetTop: row.getBoundingClientRect().top - viewport.top,
  };
}

function restoreMessageScrollAnchor(anchor, fallbackScrollTop) {
  if (!anchor?.key) {
    setMessagesScrollTop(fallbackScrollTop);
    return true;
  }
  const row = resolveMessageScrollAnchor(anchor.key) || resolveMessageScrollAnchor(captureFallbackMessageRowAnchor()?.key);
  if (!row) return false;
  const viewport = els.messages.getBoundingClientRect();
  const nextOffsetTop = row.getBoundingClientRect().top - viewport.top;
  setMessagesScrollTop(els.messages.scrollTop + nextOffsetTop - anchor.offsetTop);
  return true;
}

function captureMessageMediaPlayback() {
  const states = new Map();
  const occurrences = new Map();
  els.messages.querySelectorAll("audio, video").forEach((element) => {
    const key = mediaElementKey(element);
    if (!key) return;
    const index = occurrences.get(key) || 0;
    occurrences.set(key, index + 1);
    if (!states.has(key)) states.set(key, []);
    states.get(key)[index] = {
      currentTime: Number.isFinite(element.currentTime) ? element.currentTime : 0,
      playing: !element.paused && !element.ended,
      muted: element.muted,
      volume: element.volume,
      playbackRate: element.playbackRate,
    };
  });
  return states;
}

function restoreMediaCurrentTime(element, currentTime) {
  if (!Number.isFinite(currentTime) || currentTime <= 0) return;
  const apply = () => {
    try {
      if (Math.abs(element.currentTime - currentTime) > 0.25) {
        element.currentTime = currentTime;
      }
    } catch {
      // Some browsers reject currentTime changes until metadata is ready.
    }
  };
  if (element.readyState >= 1) {
    apply();
  } else {
    element.addEventListener("loadedmetadata", apply, { once: true });
    element.load();
  }
}

function resumeRestoredMedia(element, state) {
  const resume = () => {
    requestAnimationFrame(() => {
      restoreMediaCurrentTime(element, state.currentTime);
      const playResult = element.play();
      if (playResult?.catch) playResult.catch(() => {});
    });
  };
  if (element.readyState >= 1) {
    resume();
  } else {
    element.addEventListener("loadedmetadata", resume, { once: true });
    element.load();
  }
}

function restoreMessageMediaPlayback(states) {
  if (!states?.size) return;
  const occurrences = new Map();
  els.messages.querySelectorAll("audio, video").forEach((element) => {
    const key = mediaElementKey(element);
    if (!key || !states.has(key)) return;
    const index = occurrences.get(key) || 0;
    occurrences.set(key, index + 1);
    const state = states.get(key)[index];
    if (!state) return;
    element.muted = state.muted;
    element.volume = state.volume;
    element.playbackRate = state.playbackRate;
    if (state.playing) {
      resumeRestoredMedia(element, state);
    } else {
      restoreMediaCurrentTime(element, state.currentTime);
    }
  });
}

function beginMessageBottomStick() {
  state.messageBottomStickToken += 1;
  state.messageBottomStickActive = true;
  state.messageUserScrolledAwayFromBottom = false;
  state.messageUserScrollIntent = false;
  state.messageBottomStickStartedAt = performance.now();
  state.messageScrollAnchor = null;
  return state.messageBottomStickToken;
}

function cancelMessageBottomStick() {
  state.messageBottomStickToken += 1;
  state.messageBottomStickActive = false;
}

function messageBottomStickIsActive(token) {
  return state.messageBottomStickActive && token === state.messageBottomStickToken && !state.messageUserScrolledAwayFromBottom;
}

function elementFromNode(node) {
  if (!node) return null;
  return node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
}

function messageTextElementFromTarget(target) {
  const element = elementFromNode(target);
  if (!element) return null;
  return element.closest(".message-text, .message-edit-version-text") || element.closest(".message-row[data-message-id]")?.querySelector(".message-text") || null;
}

function rememberMessageSelectAllTarget(target, duration = 6000) {
  const messageText = messageTextElementFromTarget(target);
  if (!messageText) return;
  state.messageSelectAllTarget = messageText;
  state.messageSelectAllUntil = performance.now() + duration;
}

function activeMessageSelectAllTarget() {
  if (!state.messageSelectAllTarget || performance.now() > state.messageSelectAllUntil || !document.contains(state.messageSelectAllTarget)) {
    state.messageSelectAllTarget = null;
    state.messageSelectAllUntil = 0;
    return null;
  }
  return state.messageSelectAllTarget;
}

function selectMessageText(messageText) {
  if (!messageText) return;
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(messageText);
  state.messageSelectionGuard = true;
  selection.removeAllRanges();
  selection.addRange(range);
  state.messageSelectionGuard = false;
}

function messageTextElementFromSelection(selection = window.getSelection()) {
  if (!selection || !selection.rangeCount) return null;
  return (
    messageTextElementFromTarget(selection.anchorNode) ||
    messageTextElementFromTarget(selection.focusNode) ||
    messageTextElementFromTarget(selection.getRangeAt(0).commonAncestorContainer)
  );
}

function selectionAlreadyMatchesMessage(selection, messageText) {
  const selected = (selection?.toString() || "").trim();
  const target = (messageText?.textContent || "").trim();
  return Boolean(selected && target && selected === target);
}

function selectionLooksLikeWindowSelectAll(selection, messageText) {
  if (!selection || !selection.rangeCount || selection.isCollapsed || !messageText) return false;
  if (selectionAlreadyMatchesMessage(selection, messageText)) return false;
  if (messageText.contains(selection.anchorNode) && messageText.contains(selection.focusNode)) return false;
  const range = selection.getRangeAt(0);
  const common = elementFromNode(range.commonAncestorContainer);
  const selectedLength = selection.toString().trim().length;
  const messageLength = (messageText.textContent || "").trim().length;
  if ([document.body, document.documentElement, els.appShell, els.threadPane].includes(common)) return true;
  return Boolean(common?.classList?.contains("messages") && selectedLength > messageLength + 40);
}

function handleMessageSelectionPointerDown(event) {
  if (event.pointerType === "touch") {
    rememberMessageSelectAllTarget(event.target);
  }
}

function handleMessageSelectionContextMenu(event) {
  rememberMessageSelectAllTarget(event.target, 10000);
}

function handleMessageSelectAllKeydown(event) {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || String(event.key || "").toLowerCase() !== "a") return;
  const messageText = messageTextElementFromTarget(event.target) || messageTextElementFromSelection() || activeMessageSelectAllTarget();
  if (!messageText) return;
  event.preventDefault();
  rememberMessageSelectAllTarget(messageText);
  selectMessageText(messageText);
}

function handleDocumentSelectionChange() {
  if (state.messageSelectionGuard) return;
  const messageText = activeMessageSelectAllTarget();
  if (!messageText) return;
  const selection = window.getSelection();
  if (selectionLooksLikeWindowSelectAll(selection, messageText)) {
    selectMessageText(messageText);
  }
}

function ensureNewMessagesButton() {
  if (els.newMessagesButton) return els.newMessagesButton;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "new-messages-button hidden";
  button.addEventListener("click", () => {
    if (state.pendingPassiveMessageRender) {
      renderMessages(state.messages, "bottom");
      els.messages.focus({ preventScroll: true });
      return;
    }
    clearNewMessagesAffordance();
    const token = beginMessageBottomStick();
    scrollMessagesToBottom(token);
    els.messages.focus({ preventScroll: true });
  });
  els.threadPane.insertBefore(button, els.composer);
  els.newMessagesButton = button;
  return button;
}

function updateNewMessagesAffordance() {
  const button = ensureNewMessagesButton();
  const visible =
    state.pendingNewMessageCount > 0 &&
    Number(state.pendingNewMessageConversationId) === Number(state.currentConversationId);
  button.classList.toggle("hidden", !visible);
  button.textContent = visible
    ? state.pendingNewMessageCount > 1
      ? t("messages.new_count", { count: state.pendingNewMessageCount })
      : t("messages.new")
    : t("messages.new");
  button.setAttribute("aria-hidden", visible ? "false" : "true");
}

function clearNewMessagesAffordance() {
  state.pendingNewMessageCount = 0;
  state.pendingNewMessageConversationId = null;
  updateNewMessagesAffordance();
}

function showNewMessagesAffordance(count, conversationId = state.currentConversationId) {
  const nextCount = Math.max(1, Number(count) || 1);
  if (Number(state.pendingNewMessageConversationId) === Number(conversationId)) {
    state.pendingNewMessageCount += nextCount;
  } else {
    state.pendingNewMessageConversationId = Number(conversationId);
    state.pendingNewMessageCount = nextCount;
  }
  updateNewMessagesAffordance();
}

function renderThreadLoadingState() {
  invalidateMessageLayoutCorrections();
  cancelMessageBottomStick();
  state.messageRenderGeneration += 1;
  state.pendingPassiveMessageRender = false;
  state.pendingPassiveMessageScrollMode = "preserve";
  state.messageScrollAnchor = null;
  state.messageDomConversationId = state.currentConversationId;
  state.renderedInboundConversationId = state.currentConversationId;
  state.renderedInboundMessageId = null;
  state.renderedInboundWatermarkReady = false;
  renderReadStateButton(state.currentConversation);
  els.threadPane.classList.add("thread-loading");
  els.messages.setAttribute("aria-busy", "true");
  els.messages.setAttribute("aria-label", t("messages.loading"));
  els.messages.innerHTML = `
    <div class="thread-loading-state" role="status" aria-label="${escapeHtml(t("messages.loading"))}">
      <span class="thread-loading-bubble short"></span>
      <span class="thread-loading-bubble"></span>
      <span class="thread-loading-bubble outbound"></span>
      <span class="thread-loading-bubble medium"></span>
    </div>`;
  updateComposerOffset();
}

function finishThreadLoadingState() {
  els.threadPane.classList.remove("thread-loading");
  els.messages.removeAttribute("aria-busy");
  els.messages.setAttribute("aria-label", t("messages.aria"));
}

function renderThreadLoadError(message) {
  invalidateMessageLayoutCorrections();
  state.messageRenderGeneration += 1;
  state.messageDomConversationId = state.currentConversationId;
  state.renderedInboundConversationId = state.currentConversationId;
  state.renderedInboundMessageId = null;
  state.renderedInboundWatermarkReady = false;
  renderReadStateButton(state.currentConversation);
  finishThreadLoadingState();
  els.messages.innerHTML = `<div class="empty-state">${escapeHtml(message)}</div>`;
  updateComposerOffset();
}

function commitRenderedInboundWatermark(messages) {
  const renderedInboundMessages = messages.filter((message) => {
    const messageId = Number(message?.id);
    return message?.direction === "inbound" && Number.isSafeInteger(messageId) && messageId > 0;
  });
  const latestRenderedInbound = renderedInboundMessages.reduce(
    (latest, message) => (!latest || messageActivityKey(message) > messageActivityKey(latest) ? message : latest),
    null,
  );
  state.renderedInboundConversationId = state.currentConversationId;
  state.renderedInboundMessageId = latestRenderedInbound
    ? Number(latestRenderedInbound.read_through_message_id || latestRenderedInbound.id)
    : null;
  state.renderedInboundWatermarkReady = true;
  renderReadStateButton(state.currentConversation);
}

function messageCanBeRetried(message) {
  return Boolean(
    message?.id &&
      message.direction === "outbound" &&
      message.status_kind === "failed" &&
      message.source !== "scheduled" &&
      !isFaxMessage(message),
  );
}

function renderMessageEditHistory(message) {
  const history = message.edit_history || [];
  if (!history.length) return "";
  const editedTitle = message.edited_at
    ? t("message.edited_at", { time: formatTime(message.edited_at) })
    : t("message.edited");
  return `<button class="message-edit-history" type="button" data-message-edit-history-id="${escapeHtml(message.id)}"
    aria-haspopup="dialog" aria-controls="messageEditHistoryModal" title="${escapeHtml(editedTitle)}">${escapeHtml(t("message.edited"))}</button>`;
}

function renderMessageEditVersions(message) {
  const versions = [...(message.edit_history || []), {
    text: message.text, occurred_at: message.edited_at || message.occurred_at,
  }];
  return versions.map((version, index) => {
    const label = index === versions.length - 1 ? t("message.current_version")
      : index === 0 ? t("message.original_version") : t("message.version_number", { number: index + 1 });
    const text = index === 0 ? escapeHtml(version.text) : messageTextDiff(versions[index - 1].text, version.text)
      .map((segment) => {
        const escaped = escapeHtml(segment.text);
        if (segment.type === "insert") return `<ins title="${escapeHtml(t("message.added"))}">${escaped}</ins>`;
        if (segment.type === "delete") return `<del title="${escapeHtml(t("message.removed"))}">${escaped}</del>`;
        return escaped;
      }).join("");
    return `<li class="message-edit-version">
      <header><h3>${escapeHtml(label)}</h3>
        <time datetime="${escapeHtml(version.occurred_at)}">${escapeHtml(formatTime(version.occurred_at))}</time>
      </header>
      <div class="message-edit-version-text">${text}</div>
    </li>`;
  }).reverse().join("");
}

function renderMessageEditHistoryModal(messages = state.messages) {
  if (!isModalOpen(els.messageEditHistoryModal)) return;
  const message = messages.find((item) => String(item.id) === state.editHistoryMessageId);
  if (state.editHistoryConversationId !== state.currentConversationId || !message?.edit_history?.length) {
    closeMessageEditHistory();
    return;
  }
  const html = renderMessageEditVersions(message);
  if (els.messageEditHistoryBody.innerHTML !== html) els.messageEditHistoryBody.innerHTML = html;
}

function openMessageEditHistory(id) {
  const message = messageById(id);
  if (!els.messageEditHistoryModal || !message?.edit_history?.length) return;
  closeReactionMenu();
  blurActiveElementWithin(document);
  state.editHistoryMessageId = String(message.id);
  state.editHistoryConversationId = state.currentConversationId;
  els.messageEditHistoryModal.classList.remove("hidden");
  renderMessageEditHistoryModal();
  els.messageEditHistoryBody.scrollTop = 0;
  syncNativePullRefreshEnabled();
  requestAnimationFrame(() => {
    if (isModalOpen(els.messageEditHistoryModal)) els.messageEditHistoryClose.focus({ preventScroll: true });
  });
}

function closeMessageEditHistory({ restoreFocus = false } = {}) {
  if (!els.messageEditHistoryModal) return;
  const messageId = state.editHistoryMessageId;
  const sameConversation = state.editHistoryConversationId === state.currentConversationId;
  blurActiveElementWithin(els.messageEditHistoryModal);
  els.messageEditHistoryModal.classList.add("hidden");
  els.messageEditHistoryBody.innerHTML = "";
  state.editHistoryMessageId = null;
  state.editHistoryConversationId = null;
  syncNativePullRefreshEnabled();
  if (restoreFocus && sameConversation) {
    const trigger = [...els.messages.querySelectorAll("[data-message-edit-history-id]")]
      .find((button) => button.dataset.messageEditHistoryId === messageId);
    (trigger || els.messages).focus({ preventScroll: true });
  }
}

function handleMessageEditHistoryKeydown(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    closeMessageEditHistory({ restoreFocus: true });
  } else if (event.key === "Tab") {
    const controls = [els.messageEditHistoryClose, els.messageEditHistoryBody, els.messageEditHistoryDone];
    const index = controls.indexOf(document.activeElement);
    if (index === -1 || (!event.shiftKey && index === controls.length - 1) || (event.shiftKey && index === 0)) {
      event.preventDefault();
      controls[event.shiftKey ? controls.length - 1 : 0].focus();
    }
  }
}

function renderMessages(messages, scrollMode = "bottom", scrollOptions = {}) {
  invalidateMessageLayoutCorrections();
  state.messageRenderGeneration += 1;
  finishThreadLoadingState();
  state.pendingPassiveMessageRender = false;
  state.pendingPassiveMessageScrollMode = "preserve";
  const mediaPlayback =
    Number(state.messageDomConversationId) === Number(state.currentConversationId)
      ? captureMessageMediaPlayback()
      : new Map();
  state.messageDomConversationId = state.currentConversationId;
  const bottomStickToken = scrollMode === "bottom" ? beginMessageBottomStick() : null;
  if (scrollMode !== "bottom") cancelMessageBottomStick();
  if (scrollMode === "bottom") clearNewMessagesAffordance();
  const shouldRestoreAnchor = scrollMode === "preserve" || scrollMode === "restore";
  const scrollAnchor =
    scrollMode === "preserve"
      ? captureMessageScrollAnchor()
      : scrollMode === "restore" && scrollOptions.anchor?.key
        ? scrollOptions.anchor
        : null;
  const oldScrollTop =
    scrollMode === "restore" ? Math.max(0, Number(scrollOptions.scrollTop) || 0) : els.messages.scrollTop;
  const visibleMessages = messagesWithInlineReactions(messages);
  if (!visibleMessages.length) {
    els.messages.innerHTML = `<div class="empty-state">${escapeHtml(t("messages.empty"))}</div>`;
    commitRenderedInboundWatermark(messages);
    renderMessageEditHistoryModal(messages);
    updateComposerOffset();
    watchMessageMediaForScrollMode(scrollMode, null, els.messages.scrollTop, bottomStickToken);
    return;
  }
  let lastDay = "";
  const loadOlder = state.hasMoreMessages
    ? `<div class="older-row"><button class="small-button" id="loadOlderButton">${escapeHtml(t("messages.load_older", { count: state.olderCount }))}</button></div>`
    : "";
  els.messages.innerHTML =
    loadOlder +
    visibleMessages
      .map((message) => {
      const day = formatDay(message.occurred_at);
      const divider = day !== lastDay ? `<div class="day-divider">${escapeHtml(day)}</div>` : "";
      lastDay = day;
      const messageAttachments = message.attachments || [];
      const attachments = messageAttachments.map(renderAttachment).join("");
      const attachmentGridClass = messageAttachments.some((attachment) => isAudioAttachment(attachment, mediaUrl(attachment)))
        ? "attachment-grid audio-attachment-grid"
        : "attachment-grid";
      const standaloneReactionIcon = message.standalone_reaction
        ? normalizeReactionIcon(message.standalone_reaction.icon) || cleanReactionText(message.standalone_reaction.icon)
        : "";
      const standaloneReaction = standaloneReactionIcon
        ? `<div class="standalone-reaction-icon" title="${escapeHtml(standaloneReactionIcon)}" aria-label="${escapeHtml(standaloneReactionIcon)}">${escapeHtml(standaloneReactionIcon)}</div>`
        : "";
      const reactions = renderMessageReactions(message);
      const typeLabel = isVoicemailMessage(message) ? t("message.voicemail") : isFaxMessage(message) ? t("message.fax") : "";
      const messageTypeLabel = typeLabel ? `<div class="message-type-label">${escapeHtml(typeLabel)}</div>` : "";
      const statusKind = message.status_kind || "neutral";
      const statusLabel = localizedStatusLabel(message.status, message.status_label || message.status || "");
      const statusDetail = message.status_detail || "";
      const messageId = message.id !== undefined && message.id !== null ? String(message.id) : "";
      const scheduledMessageId = message.scheduled_message_id ? String(message.scheduled_message_id) : "";
      const isQueuedScheduledMessage = Boolean(scheduledMessageId) && message.source === "scheduled" && message.status === "scheduled";
      const isFailedScheduledMessage = Boolean(scheduledMessageId) && message.source === "scheduled" && statusKind === "failed";
      const queuedDetail = isQueuedScheduledMessage
        ? `<div class="message-queue-detail">${escapeHtml(t("schedule.queued_for", { time: formatTime(message.occurred_at, true) }))}</div>`
        : "";
      const cancelScheduledAction = isQueuedScheduledMessage
        ? `<button class="message-inline-action" type="button" data-cancel-scheduled-id="${escapeHtml(scheduledMessageId)}">${escapeHtml(t("schedule.cancel"))}</button>`
        : "";
      const sendScheduledNowAction = isQueuedScheduledMessage
        ? `<button class="message-inline-action primary-inline-action" type="button" data-send-scheduled-id="${escapeHtml(scheduledMessageId)}">${escapeHtml(t("schedule.send_now"))}</button>`
        : "";
      const retryScheduledAction = isFailedScheduledMessage
        ? `<button class="message-inline-action primary-inline-action" type="button" data-send-scheduled-id="${escapeHtml(scheduledMessageId)}">${escapeHtml(t("message.retry"))}</button>`
        : "";
      const retryingMessage = state.retryingMessageIds.has(messageId);
      const retryMessageAction = messageCanBeRetried(message)
        ? `<button class="message-inline-action primary-inline-action" type="button" data-retry-message-id="${escapeHtml(messageId)}"${retryingMessage ? ' disabled aria-busy="true"' : ""}>${escapeHtml(t(retryingMessage ? "message.retrying" : "message.retry"))}</button>`
        : "";
      const inlineActions = sendScheduledNowAction || cancelScheduledAction || retryScheduledAction || retryMessageAction
        ? `<span class="message-inline-actions">${sendScheduledNowAction}${cancelScheduledAction}${retryScheduledAction}${retryMessageAction}</span>`
        : "";
      const hasAudioAttachment = messageAttachments.some((attachment) => isAudioAttachment(attachment, mediaUrl(attachment)));
      const currentSender = participantByPhone(message.from_number);
      const senderDisplay = participantSavedName(currentSender) || message.from_display || phoneDisplay(message.from_number);
      const senderColorValue = String(currentSender?.color || message.sender_color || "").trim();
      const senderColor =
        message.direction === "inbound" &&
        state.currentConversation?.kind === "group" &&
        /^#[0-9a-f]{6}$/i.test(senderColorValue)
          ? senderColorValue.toLowerCase()
          : "";
      const bubbleStyle = message.direction === "outbound" && message.identity_color
        ? ` style="--message-out:${escapeHtml(message.identity_color)}"`
        : senderColor
          ? ` style="--message-participant:${escapeHtml(senderColor)}"`
          : "";
      const canReact = messageCanBeReactedTo(message);
      const isSearchTarget = Boolean(messageId && messageId === state.searchTargetMessageId);
      const isSparkling = Number(message._sparkleUntil || 0) > Date.now();
      const assignmentBadge = limitedAssignmentBadgeHtml(
        limitedAssignmentsForRecord(message),
        "message-assignment-badge",
      );
      const messageTextHtml = isSearchTarget
        ? renderHighlightedText(message.text || "", state.searchTargetTerms)
        : escapeHtml(message.text);
      const failureDetail =
        statusKind === "failed" || statusKind === "warning"
          ? `<div class="message-error ${statusKind}">
              <strong>${statusKind === "failed" ? escapeHtml(t("message.send_failed")) : escapeHtml(t("message.delivery_unconfirmed"))}</strong>
              <span>${escapeHtml(statusDetail || statusLabel)}</span>
            </div>`
          : "";
      return `
        ${divider}
        <article class="message-row ${message.direction} ${statusKind} ${messageAttachments.length ? "attachment-message" : ""} ${hasAudioAttachment ? "audio-message" : ""} ${canReact ? "reactable" : ""} ${isSearchTarget ? "search-target" : ""} ${isSparkling ? "message-sparkling" : ""} ${senderColor ? "participant-colored" : ""}" data-message-id="${escapeHtml(messageId)}"${bubbleStyle}>
          <div class="message-stack">
            <div class="message-bubble">
              ${messageTypeLabel}
              ${attachments ? `<div class="${attachmentGridClass}">${attachments}</div>` : ""}
              ${standaloneReaction}
              ${message.text ? `<div class="message-text">${messageTextHtml}</div>` : ""}
              ${queuedDetail}
              ${failureDetail}
              <div class="message-meta">
                <span>${escapeHtml(senderDisplay)}</span>
                ${assignmentBadge}
                <time>${escapeHtml(formatTime(message.occurred_at))}</time>
                <span class="message-status ${escapeHtml(statusKind)}" title="${escapeHtml(statusDetail)}">${escapeHtml(statusLabel)}</span>
                ${inlineActions}
                ${renderMessageEditHistory(message)}
              </div>
            </div>
            ${reactions}
          </div>
        </article>`;
      })
      .join("");
  commitRenderedInboundWatermark(messages);
  renderMessageEditHistoryModal(messages);
  restoreMessageMediaPlayback(mediaPlayback);
  updateComposerOffset();
  if (shouldRestoreAnchor) {
    restoreMessageScrollAnchor(scrollAnchor, oldScrollTop);
    state.messageScrollAnchor = captureMessageScrollAnchor() || scrollAnchor;
  } else if (scrollMode === "bottom") {
    scrollMessagesToBottom(bottomStickToken);
  }
  watchMessageMediaForScrollMode(scrollMode, scrollAnchor, els.messages.scrollTop, bottomStickToken);
}

function watchMessageMediaForScrollMode(
  scrollMode,
  scrollAnchor = null,
  initialScrollTop = els.messages.scrollTop,
  bottomStickToken = null,
) {
  const shouldStick = scrollMode === "bottom";
  const shouldPreserve = (scrollMode === "preserve" || scrollMode === "restore") && Boolean(scrollAnchor);
  const media = [...els.messages.querySelectorAll("img, video, audio, iframe")];
  if (!media.length) return;
  let expectedScrollTop = initialScrollTop;
  let observedScrollHeight = els.messages.scrollHeight;
  let correctionFrame = null;
  const conversationId = state.currentConversationId;
  const renderGeneration = state.messageRenderGeneration;
  const userIntentGeneration = state.messageUserIntentGeneration;
  const isCurrent = () =>
    conversationId === state.currentConversationId &&
    renderGeneration === state.messageRenderGeneration &&
    userIntentGeneration === state.messageUserIntentGeneration;
  const keepScrollPosition = () => {
    correctionFrame = null;
    if (!isCurrent()) return;
    const nextScrollHeight = els.messages.scrollHeight;
    if (Math.abs(nextScrollHeight - observedScrollHeight) < 1) return;
    observedScrollHeight = nextScrollHeight;
    updateComposerOffset();
    if (shouldStick) {
      if (messageBottomStickIsActive(bottomStickToken)) {
        scrollMessagesToBottom(bottomStickToken);
      } else if (state.messageScrollAnchor) {
        restoreMessageScrollAnchor(state.messageScrollAnchor, els.messages.scrollTop);
      }
      expectedScrollTop = els.messages.scrollTop;
      return;
    }
    const activeAnchor = state.messageScrollAnchor || scrollAnchor;
    if (!shouldPreserve || !activeAnchor) {
      expectedScrollTop = els.messages.scrollTop;
      return;
    }
    if (restoreMessageScrollAnchor(activeAnchor, expectedScrollTop)) {
      expectedScrollTop = els.messages.scrollTop;
    }
  };
  const queueScrollCorrection = () => {
    if (!isCurrent() || correctionFrame !== null) return;
    correctionFrame = requestAnimationFrame(keepScrollPosition);
  };
  media.forEach((item) => {
    if (item.tagName === "IMG" && item.complete) return;
    item.addEventListener("load", queueScrollCorrection, { once: true });
    item.addEventListener("loadedmetadata", queueScrollCorrection, { once: true });
    item.addEventListener("error", queueScrollCorrection, { once: true });
  });
}

function messageById(id) {
  const targetId = String(id || "");
  if (!targetId) return null;
  return state.messages.find((message) => String(message.id) === targetId) || null;
}

function messageRowById(id) {
  const targetId = String(id || "");
  if (!targetId) return null;
  return [...els.messages.querySelectorAll(".message-row[data-message-id]")].find((row) => row.dataset.messageId === targetId) || null;
}

function scrollMessageRowIntoView(id) {
  const row = messageRowById(id);
  if (!row) return false;
  const viewport = els.messages.getBoundingClientRect();
  const rowRect = row.getBoundingClientRect();
  const nextTop = els.messages.scrollTop + rowRect.top - viewport.top - Math.max(24, (viewport.height - rowRect.height) * 0.35);
  setMessagesScrollTop(nextTop);
  const settledRowRect = row.getBoundingClientRect();
  const targetAnchor = {
    key: `message:${row.dataset.messageId}:row`,
    offsetTop: settledRowRect.top - els.messages.getBoundingClientRect().top,
  };
  invalidateMessageLayoutCorrections({ userIntent: true });
  cancelMessageBottomStick();
  state.messageScrollAnchor = targetAnchor;
  state.messageUserScrolledAwayFromBottom = !isNearMessageBottom();
  watchMessageMediaForScrollMode("preserve", targetAnchor, els.messages.scrollTop, null);
  row.classList.add("search-target-flash");
  window.setTimeout(() => row.classList.remove("search-target-flash"), 1800);
  return true;
}

async function revealMessageInThread(messageId, options = {}) {
  const targetId = String(messageId || "");
  if (!targetId) return false;
  const conversationId = Number(options.conversationId || state.currentConversationId);
  const requestSeq = options.requestSeq;
  const isCurrent = () =>
    conversationId === Number(state.currentConversationId) &&
    (requestSeq === undefined || requestSeq === state.openConversationSeq);
  let attempts = 0;
  while (isCurrent() && !messageById(targetId) && state.hasMoreMessages && attempts < 30) {
    attempts += 1;
    const loaded = await loadOlderMessages({ render: false, schedulePoll: false, signal: options.signal });
    if (!loaded) break;
  }
  if (!isCurrent()) return false;
  renderMessages(state.messages, "preserve");
  return scrollMessageRowIntoView(targetId);
}

async function expandThreadPayloadToMessage(payload, messageId, options = {}) {
  const targetId = String(messageId || "");
  const conversationId = Number(options.conversationId);
  const shouldContinue = typeof options.shouldContinue === "function" ? options.shouldContinue : () => true;
  const expanded = {
    ...payload,
    messages: [...(payload?.messages || [])],
    has_more: Boolean(payload?.has_more),
    older_count: Number(payload?.older_count || 0),
  };
  let attempts = 0;
  const hasTarget = () => expanded.messages.some((message) => String(message.id) === targetId);
  while (targetId && conversationId && shouldContinue() && !hasTarget() && expanded.has_more && attempts < 30) {
    const oldest = expanded.messages[0];
    if (!oldest?.occurred_at || oldest.id === undefined || oldest.id === null) break;
    attempts += 1;
    const before = encodeURIComponent(oldest.occurred_at);
    const olderPayload = await api(
      `/api/conversations/${conversationId}/messages?limit=80&before=${before}&before_id=${oldest.id}`,
      { signal: options.signal },
    );
    if (!shouldContinue()) break;
    const olderMessages = olderPayload.messages || [];
    expanded.messages = [...olderMessages, ...expanded.messages];
    expanded.has_more = Boolean(olderPayload.has_more) && olderMessages.length > 0;
    expanded.older_count = Number(olderPayload.older_count || 0);
    if (!olderMessages.length) break;
  }
  return expanded;
}

function messageCanBeReactedTo(message) {
  if (!message?.id || message.direction !== "inbound") return false;
  if (message.source === "scheduled" || message.source === "optimistic") return false;
  if (!cleanReactionText(message.text || "")) return false;
  return !parseMessageReaction(message);
}

function reactionTargetFromEvent(event) {
  if (event.target.closest("a, button, input, textarea, select, audio, video, object, [data-lightbox-src], .message-reaction, .message-edit-history")) {
    return null;
  }
  const row = event.target.closest(".message-row[data-message-id]");
  if (!row) return null;
  return { row, message: messageById(row.dataset.messageId) };
}

function closeReactionMenu() {
  state.reactionTargetId = null;
  state.reactionLongPressTriggered = false;
  if (!els.reactionMenu) return;
  els.reactionMenu.classList.add("hidden");
  els.reactionMenu.style.removeProperty("left");
  els.reactionMenu.style.removeProperty("top");
  els.reactionMenu.style.removeProperty("visibility");
}

function reactionMenuIsOpen() {
  return Boolean(els.reactionMenu && !els.reactionMenu.classList.contains("hidden"));
}

function positionReactionMenu(row) {
  if (!els.reactionMenu || !row) return;
  const bubble = row.querySelector(".message-bubble") || row;
  const bubbleRect = bubble.getBoundingClientRect();
  els.reactionMenu.style.visibility = "hidden";
  els.reactionMenu.classList.remove("hidden");
  requestAnimationFrame(() => {
    const menuRect = els.reactionMenu.getBoundingClientRect();
    const gap = 8;
    let top = bubbleRect.top - menuRect.height - gap;
    if (top < gap) {
      top = bubbleRect.bottom + gap;
    }
    top = clamp(top, gap, Math.max(gap, window.innerHeight - menuRect.height - gap));
    const preferredLeft =
      row.classList.contains("outbound") ? bubbleRect.right - menuRect.width : bubbleRect.left;
    const left = clamp(preferredLeft, gap, Math.max(gap, window.innerWidth - menuRect.width - gap));
    els.reactionMenu.style.left = `${left}px`;
    els.reactionMenu.style.top = `${top}px`;
    els.reactionMenu.style.visibility = "";
  });
}

function openReactionMenu(row, message) {
  if (!els.reactionMenu) return;
  if (!messageCanBeReactedTo(message)) {
    if (!message || message.direction !== "inbound" || parseMessageReaction(message)) return;
    toast(t("message.react_requires_text"));
    return;
  }
  state.reactionTargetId = String(message.id);
  els.reactionMenu.innerHTML = MESSAGE_REACTION_OPTIONS.map(
    (option) => `
      <button class="reaction-option" type="button" role="menuitem" data-reaction-action="${escapeHtml(option.action)}" title="${escapeHtml(
        t(option.labelKey),
      )}" aria-label="${escapeHtml(t(option.labelKey))}">
        <span>${escapeHtml(option.icon)}</span>
      </button>`,
  ).join("");
  positionReactionMenu(row);
}

function reactionMessageText(action, message) {
  const targetText = cleanReactionText(message?.text || "");
  const verb = `${String(action || "").slice(0, 1).toUpperCase()}${String(action || "").slice(1)}`;
  return `${verb} “${targetText}”`;
}

function updateOptimisticMessage(
  optimisticId,
  conversationId,
  updater,
  { active = Number(conversationId) === Number(state.currentConversationId), scrollMode = null } = {},
) {
  let activeChanged = false;
  if (active) {
    state.messages = state.messages.map((message) => {
      if (message.id !== optimisticId) return message;
      activeChanged = true;
      return updater(message);
    });
    if (activeChanged && scrollMode) renderMessages(state.messages, scrollMode);
  }
  const id = Number(conversationId);
  const cached = id ? state.threadCache.get(id) : null;
  if (cached) {
    let cachedChanged = false;
    const messages = cached.messages.map((message) => {
      if (message.id !== optimisticId) return message;
      cachedChanged = true;
      return updater(message);
    });
    if (cachedChanged) state.threadCache.set(id, { ...cached, messages });
  }
  return activeChanged;
}

function confirmOptimisticMessage(optimisticId, conversationId, payload, options = {}) {
  const rawMessageId = payload?.message_id;
  const numericMessageId = Number(rawMessageId);
  const confirmedMessageId = Number.isFinite(numericMessageId) && numericMessageId > 0 ? numericMessageId : rawMessageId;
  updateOptimisticMessage(
    optimisticId,
    conversationId,
    (message) => ({
      ...message,
      ...(confirmedMessageId ? { id: confirmedMessageId } : {}),
      conversation_id: Number(conversationId) || message.conversation_id,
      source: "api",
    }),
    options,
  );
}

function removeOptimisticMessage(optimisticId, conversationId, options = {}) {
  let activeChanged = false;
  const active = options.active ?? Number(conversationId) === Number(state.currentConversationId);
  if (active) {
    const previousLength = state.messages.length;
    state.messages = state.messages.filter((message) => message.id !== optimisticId);
    activeChanged = state.messages.length !== previousLength;
    if (activeChanged) renderMessages(state.messages, options.scrollMode || "preserve");
  }
  const id = Number(conversationId);
  const cached = id ? state.threadCache.get(id) : null;
  if (cached) {
    const messages = cached.messages.filter((message) => message.id !== optimisticId);
    if (messages.length !== cached.messages.length) state.threadCache.set(id, { ...cached, messages });
  }
  return activeChanged;
}

async function sendReaction(action) {
  if (state.pendingConversationId) {
    closeReactionMenu();
    return;
  }
  const message = messageById(state.reactionTargetId);
  if (!messageCanBeReactedTo(message)) {
    closeReactionMenu();
    toast(t("message.react_requires_text"));
    return;
  }
  const draft = {
    conversation_id: state.currentConversationId,
    from_number: els.fromNumber.value,
    to_numbers: currentRecipients(),
    text: reactionMessageText(action, message),
    media_urls: [],
  };
  const conversationId = Number(draft.conversation_id);
  if (!draft.to_numbers.length) {
    toast(t("recipient.add_one"));
    return;
  }
  closeReactionMenu();
  const optimisticMessageId = applyOptimisticOutgoingMessage(draft, null, { scrollMode: "preserve" });
  let sendSucceeded = false;
  try {
    const payload = await api("/api/messages", {
      method: "POST",
      body: JSON.stringify(draft),
    });
    sendSucceeded = true;
    confirmOptimisticMessage(optimisticMessageId, conversationId, payload, {
      active: state.currentConversationId === conversationId,
    });
    playMessageSound("send");
    if (payload.conversation) {
      mergeConversationIntoLoadedState(payload.conversation);
      markLoadedConversationRead(conversationId);
    }
    syncUnreadConversationCount(payload.unread_count);
    if (state.currentConversationId === conversationId) {
      renderThreadHeader();
    }
    renderConversations();
    await Promise.all([
      loadConversations({ preserveScroll: true }),
      state.currentConversationId === conversationId
        ? refreshCurrentConversationStatus({ knownChanged: true, force: true })
        : Promise.resolve(),
    ]);
  } catch (error) {
    if (!sendSucceeded) {
      const active = state.currentConversationId === conversationId;
      removeOptimisticMessage(optimisticMessageId, conversationId, { active, scrollMode: "preserve" });
      if (active) showComposerError(error.message || t("message.react_failed"));
    }
    toast(error.message || t("message.react_failed"));
  }
}

function clearReactionPressTimer() {
  if (state.reactionPressTimer) {
    clearTimeout(state.reactionPressTimer);
    state.reactionPressTimer = null;
  }
  state.reactionPressPointerId = null;
}

function beginMessageReactionPress(event) {
  if (event.button !== undefined && event.button !== 0) return;
  const target = reactionTargetFromEvent(event);
  if (!target || !messageCanBeReactedTo(target.message)) return;
  clearReactionPressTimer();
  state.reactionLongPressTriggered = false;
  state.reactionPressPointerId = event.pointerId;
  state.reactionPressStartX = event.clientX;
  state.reactionPressStartY = event.clientY;
  state.reactionPressTimer = setTimeout(() => {
    state.reactionLongPressTriggered = true;
    openReactionMenu(target.row, target.message);
  }, 520);
}

function moveMessageReactionPress(event) {
  if (state.reactionPressPointerId !== event.pointerId) return;
  const dx = event.clientX - state.reactionPressStartX;
  const dy = event.clientY - state.reactionPressStartY;
  if (Math.hypot(dx, dy) > 10) {
    clearReactionPressTimer();
  }
}

function endMessageReactionPress(event) {
  if (state.reactionPressPointerId !== event.pointerId) return;
  clearReactionPressTimer();
}

function collectLightboxImages() {
  state.lightboxImages = [...els.messages.querySelectorAll("[data-lightbox-src]")].map((link) => ({
    src: link.dataset.lightboxSrc,
  }));
}

function renderLightbox() {
  const current = state.lightboxImages[state.lightboxIndex];
  if (!current) return;
  els.lightboxImage.src = current.src;
  els.lightboxPrev.hidden = state.lightboxImages.length <= 1;
  els.lightboxNext.hidden = state.lightboxImages.length <= 1;
}

function openLightbox(src) {
  collectLightboxImages();
  const index = state.lightboxImages.findIndex((image) => image.src === src);
  state.lightboxIndex = index >= 0 ? index : 0;
  renderLightbox();
  els.lightbox.classList.remove("hidden");
  els.lightbox.focus();
}

function closeLightbox() {
  els.lightbox.classList.add("hidden");
  els.lightboxImage.removeAttribute("src");
}

function stepLightbox(offset) {
  if (!state.lightboxImages.length) return;
  state.lightboxIndex = (state.lightboxIndex + offset + state.lightboxImages.length) % state.lightboxImages.length;
  renderLightbox();
}

function scrollMessagesToBottom(bottomStickToken = null) {
  updateComposerOffset();
  const conversationId = state.currentConversationId;
  const renderGeneration = state.messageRenderGeneration;
  const scroll = () => {
    if (conversationId !== state.currentConversationId || renderGeneration !== state.messageRenderGeneration) return;
    if (bottomStickToken !== null && !messageBottomStickIsActive(bottomStickToken)) return;
    setMessagesScrollTop(maxMessagesScrollTop());
  };
  requestAnimationFrame(() => {
    scroll();
    requestAnimationFrame(scroll);
  });
}

function isNearMessageBottom() {
  return maxMessagesScrollTop() - els.messages.scrollTop < 120;
}

function markMessageUserScrollIntent() {
  state.composerInputScrollGuard = null;
  state.messageUserScrollIntent = true;
  invalidateMessageLayoutCorrections({ userIntent: true });
  cancelMessageBottomStick();
}

function markMessageKeyboardScrollIntent(event) {
  if (!["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) return;
  if (isEditableKeyTarget(event.target)) return;
  markMessageUserScrollIntent();
}

function isComposerEditTarget(event) {
  return event.target === els.messageText;
}

function isComposerEditKey(event) {
  if (!isComposerEditTarget(event) || event.altKey || event.ctrlKey || event.metaKey) return false;
  return event.key.length === 1 || ["Backspace", "Delete", "Enter"].includes(event.key);
}

function beginComposerInputScrollGuard(event) {
  if (!isComposerEditTarget(event) || !els.messages) return;
  state.composerInputScrollGuard = {
    scrollTop: els.messages.scrollTop,
    maxScrollTop: maxMessagesScrollTop(),
    expiresAt: performance.now() + 350,
  };
}

function beginComposerKeyScrollGuard(event) {
  if (isComposerEditKey(event)) {
    beginComposerInputScrollGuard(event);
  }
}

function restoreComposerInputScrollGuard({ keepActive = true } = {}) {
  const guard = state.composerInputScrollGuard;
  if (!guard || !els.messages) return false;
  if (performance.now() > guard.expiresAt) {
    state.composerInputScrollGuard = null;
    return false;
  }
  const maxScrollTop = maxMessagesScrollTop();
  const target = Math.abs(guard.maxScrollTop - guard.scrollTop) < 2 ? maxScrollTop : clamp(guard.scrollTop, 0, maxScrollTop);
  const changed = Math.abs(els.messages.scrollTop - target) > 1;
  if (changed) {
    setMessagesScrollTop(target);
  }
  if (!keepActive) {
    state.composerInputScrollGuard = null;
  }
  return changed;
}

function endComposerInputScrollGuard(event) {
  if (!isComposerEditTarget(event)) return;
  restoreComposerInputScrollGuard();
  requestAnimationFrame(() => restoreComposerInputScrollGuard({ keepActive: false }));
}

function handleComposerTextInput() {
  updateMessageCounter();
  keepComposerInputVisible();
  restoreComposerInputScrollGuard();
  requestAnimationFrame(() => restoreComposerInputScrollGuard());
  showComposerError("");
  // Keep the in-memory draft current while the field is focused. Conversation
  // loads and live refreshes can finish after typing starts, so a blur-only
  // snapshot may be stale by the time their reconciliation work completes.
  saveComposerDraftForCurrentRecipients();
}

function handleMessagesScroll() {
  if (clampMessagesScrollTop()) return;
  if (restoreComposerInputScrollGuard()) return;
  if (isNearMessageBottom()) {
    state.messageUserScrolledAwayFromBottom = false;
    state.messageUserScrollIntent = false;
    state.messageScrollAnchor = null;
    if (state.pendingPassiveMessageRender && state.pendingNewMessageCount > 0) {
      state.pendingPassiveMessageScrollMode = "bottom";
      return;
    }
    clearNewMessagesAffordance();
    return;
  }
  const initializingBottomStick = performance.now() - state.messageBottomStickStartedAt < 180;
  if (state.messageUserScrollIntent || !initializingBottomStick) {
    state.messageUserScrolledAwayFromBottom = true;
    scheduleMessageScrollAnchorCapture();
  }
}

function isEditableKeyTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [contenteditable='plaintext-only']"));
}

function navigateThreadsWithArrowKey(event) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return false;
  if (!["ArrowUp", "ArrowDown"].includes(event.key)) return false;
  if (isEditableKeyTarget(event.target)) return false;
  const navigationConversationId = Number(state.pendingConversationId || state.currentConversationId);
  if (!navigationConversationId || !state.conversations.length) return false;
  event.preventDefault();
  const offset = event.key === "ArrowDown" ? 1 : -1;
  const currentIndex = state.conversations.findIndex(
    (conversation) => Number(conversation.id) === navigationConversationId,
  );
  const baseIndex = currentIndex >= 0 ? currentIndex : 0;
  const nextIndex = clamp(baseIndex + offset, 0, state.conversations.length - 1);
  const next = state.conversations[nextIndex];
  if (!next || Number(next.id) === navigationConversationId) return true;
  openConversation(next.id, { focusConversation: true }).catch((error) => {
    if (error?.name !== "AbortError") toast(error.message);
  });
  return true;
}

function hotkeyCanRunInTarget(event) {
  if (!isEditableKeyTarget(event.target)) return true;
  return event.metaKey || event.ctrlKey || event.altKey;
}

function runHotkey(event) {
  if (!state.hotkeysEnabled || event.defaultPrevented) return false;
  if (!hotkeyCanRunInTarget(event)) return false;
  const command = state.hotkeys[hotkeyFromEvent(event)];
  if (!command) return false;
  if (state.pendingConversationId && ["focus_message", "toggle_read", "archive"].includes(command)) {
    event.preventDefault();
    return true;
  }
  const handler = HOTKEY_COMMANDS[command];
  if (!handler) return false;
  event.preventDefault();
  Promise.resolve(handler()).catch((error) => toast(error.message));
  return true;
}

function handleGlobalKeydown(event) {
  if (isModalOpen(els.messageEditHistoryModal)) {
    handleMessageEditHistoryKeydown(event);
    return;
  }
  if (isSetupWizardOpen()) {
    if (event.key === "Tab") {
      trapSetupWizardFocus(event);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      requestSetupWizardClose().catch((error) => toast(error.message));
    }
    return;
  }
  const settingsOpen = !els.settingsModal.classList.contains("hidden");
  if (settingsOpen) {
    if (event.key === "Escape") {
      closeSettings();
      event.preventDefault();
    }
    return;
  }
  const statsOpen = !els.statsModal.classList.contains("hidden");
  if (statsOpen) {
    if (event.key === "Escape") {
      closeStats();
      event.preventDefault();
    }
    return;
  }
  if (isContactNameModalOpen()) {
    if (event.key === "Escape") {
      closeContactNameModal({ restoreFocus: true });
      event.preventDefault();
    }
    return;
  }
  if (isModalOpen(els.groupMembersModal)) {
    if (event.key === "Escape") {
      closeGroupMembersModal({ restoreFocus: true });
      event.preventDefault();
    }
    return;
  }
  const scheduleOpen = !els.scheduleModal.classList.contains("hidden");
  if (scheduleOpen) {
    if (event.key === "Escape") {
      closeScheduleModal();
      event.preventDefault();
    }
    return;
  }
  const faxOpen = els.faxModal && !els.faxModal.classList.contains("hidden");
  if (faxOpen) {
    if (event.key === "Escape") {
      closeFaxModal();
      event.preventDefault();
    }
    return;
  }
  const lightboxOpen = !els.lightbox.classList.contains("hidden");
  if (lightboxOpen) {
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
    if (["Escape", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
    }
    return;
  }
  if (event.key === "Escape" && !els.reactionMenu?.classList.contains("hidden")) {
    closeReactionMenu();
    event.preventDefault();
    return;
  }
  if (event.key === "Escape" && closeDetailsOverlay({ restoreFocus: true })) {
    event.preventDefault();
    return;
  }
  if (event.key === "Escape" && state.selectedConversationIds.size) {
    clearConversationSelection();
    event.preventDefault();
    return;
  }
  if (event.key === "Escape" && els.conversationSearch.value && !isEditableKeyTarget(event.target)) {
    clearConversationSearch();
    event.preventDefault();
    return;
  }
  if (navigateThreadsWithArrowKey(event)) return;
  runHotkey(event);
}

function clearStatusPoll() {
  if (state.statusPollTimer) {
    clearTimeout(state.statusPollTimer);
    state.statusPollTimer = null;
  }
}

function conversationThreadIsVisible() {
  return Boolean(state.currentConversationId) &&
    (isDesktopLayout() || document.body.classList.contains("mobile-thread-open"));
}

function scheduleStatusPoll() {
  clearStatusPoll();
  const globalPollIsFrequentEnough =
    state.autoRefreshSeconds > 0 && state.autoRefreshSeconds <= MIN_AUTO_REFRESH_SECONDS;
  if (
    state.pendingConversationId ||
    state.openConversationController ||
    !conversationThreadIsVisible() ||
    globalPollIsFrequentEnough ||
    document.hidden
  ) {
    return;
  }
  state.statusPollTimer = setTimeout(() => {
    state.statusPollTimer = null;
    pollForChanges({ passive: true })
      .catch((error) => toast(error.message))
      .finally(() => {
        if (!state.statusPollTimer) scheduleStatusPoll();
      });
  }, MIN_AUTO_REFRESH_SECONDS * 1000);
}

function clearAutoRefresh() {
  if (state.autoRefreshTimer) {
    clearTimeout(state.autoRefreshTimer);
    state.autoRefreshTimer = null;
  }
}

function scheduleAutoRefresh() {
  clearAutoRefresh();
  if (!state.bootstrap || !state.autoRefreshSeconds || document.hidden) return;
  state.autoRefreshTimer = setTimeout(() => {
    pollForChanges().catch((error) => toast(error.message));
  }, state.autoRefreshSeconds * 1000);
}

function refreshQuery() {
  return state.currentConversationId ? `?conversation_id=${encodeURIComponent(state.currentConversationId)}` : "";
}

function renderPendingPassiveMessages() {
  if (!state.pendingPassiveMessageRender || messageMediaIsPlaying()) return;
  renderMessages(state.messages, state.pendingPassiveMessageScrollMode || "preserve");
}

function queuePendingPassiveMessageRender(scrollMode = "preserve") {
  if (!state.pendingPassiveMessageRender || scrollMode === "bottom") {
    state.pendingPassiveMessageScrollMode = scrollMode;
  }
  state.pendingPassiveMessageRender = true;
  window.setTimeout(renderPendingPassiveMessages, 500);
}

function conversationPayloadMatchesState(payload) {
  return JSON.stringify(payload?.conversation || null) === JSON.stringify(state.currentConversation || null);
}

function participantMetadataSignature(conversation) {
  return JSON.stringify(
    (conversation?.participants || [])
      .filter((participant) => participant.role === "participant")
      .map((participant) => [participant.phone_number, participant.display || "", participant.color || ""])
      .sort(([firstPhone], [secondPhone]) => String(firstPhone).localeCompare(String(secondPhone))),
  );
}

function messagePayloadMatchesState(payload) {
  return (
    JSON.stringify(payload?.messages || []) === JSON.stringify(state.messages || []) &&
    Boolean(payload?.has_more) === Boolean(state.hasMoreMessages) &&
    Number(payload?.older_count || 0) === Number(state.olderCount || 0)
  );
}

function inboundSoundKey(occurredAt, id) {
  const timestamp = String(occurredAt || "");
  if (!timestamp) return "";
  return `${timestamp}|${String(id || 0).padStart(12, "0")}`;
}

function latestInboundSoundKeyFromConversations(conversations = []) {
  return conversations.reduce((latest, conversation) => {
    if (String(conversation.last_direction || "").toLowerCase() !== "inbound") return latest;
    const key = inboundSoundKey(conversation.last_occurred_at || conversation.sort_at, conversation.last_message_id || conversation.id);
    return key > latest ? key : latest;
  }, "");
}

function latestInboundSoundKeyFromMessages(messages = []) {
  return messages.reduce((latest, message) => {
    if (String(message.direction || "").toLowerCase() !== "inbound") return latest;
    const key = inboundSoundKey(message.occurred_at, message.id);
    return key > latest ? key : latest;
  }, "");
}

function messageIdentityKey(message) {
  const id = message?.id;
  if (id !== undefined && id !== null && id !== "") return String(id);
  const parts = [message?.source, message?.occurred_at, message?.direction, message?.text].map((part) => String(part || ""));
  return parts.some(Boolean) ? parts.join("|") : "";
}

function messageChronologyKey(message) {
  return `${String(message?.occurred_at || "")}|${String(message?.id || "").padStart(16, "0")}`;
}

function messageActivityKey(message) {
  return messageChronologyKey({
    occurred_at: message.last_activity_at || message.occurred_at,
    id: message.read_through_message_id || message.id,
  });
}

function oldestLoadedMessage(messages = []) {
  return messages.filter((message) => {
    const id = Number(message.id);
    return Number.isSafeInteger(id) && id > 0 && message.occurred_at;
  }).reduce((earliest, message) => (
    !earliest || messageChronologyKey(message) < messageChronologyKey(earliest) ? message : earliest
  ), null);
}

function refreshedMessagesQuery(messages = []) {
  const oldest = oldestLoadedMessage(messages);
  return oldest
    ? `&loaded_after=${encodeURIComponent(oldest.occurred_at)}&loaded_after_id=${encodeURIComponent(oldest.id)}`
    : "";
}

function mergeRefreshedMessageTail(previousMessages = [], nextMessages = []) {
  if (!previousMessages.length) return nextMessages;
  const retryableOptimisticMessages = previousMessages.filter(
    (message) =>
      message.source === "optimistic" &&
      (message.status === "sending" || message.status_kind === "failed"),
  );
  if (!nextMessages.length) return retryableOptimisticMessages;
  const previousByKey = new Map(previousMessages.map((message) => [messageIdentityKey(message), message]));
  const refreshedMessages = nextMessages.map((message) => {
    const previous = previousByKey.get(messageIdentityKey(message));
    return previous?._sparkleUntil ? { ...message, _sparkleUntil: previous._sparkleUntil } : message;
  });
  const nextKeys = new Set(refreshedMessages.map(messageIdentityKey).filter(Boolean));
  const unresolvedOptimisticMessages = retryableOptimisticMessages.filter(
    (message) => !nextKeys.has(messageIdentityKey(message)),
  );
  const overlapIndex = previousMessages.findIndex((message) => nextKeys.has(messageIdentityKey(message)));
  const prefix =
    overlapIndex >= 0
      ? previousMessages.slice(0, overlapIndex)
      : previousMessages.filter((message) => messageChronologyKey(message) < messageChronologyKey(refreshedMessages[0]));
  const merged = [
    ...prefix.filter((message) => !nextKeys.has(messageIdentityKey(message))),
    ...refreshedMessages,
  ];
  const mergedKeys = new Set(merged.map(messageIdentityKey).filter(Boolean));
  unresolvedOptimisticMessages.forEach((message) => {
    const key = messageIdentityKey(message);
    if (!key || mergedKeys.has(key)) return;
    merged.push(message);
    mergedKeys.add(key);
  });
  return merged;
}

function mergeRefreshedThreadPayload(previousMessages, payload) {
  const freshMessages = payload?.messages || [];
  const replacedIds = new Set((payload?.replaced_message_ids || []).map(String));
  const updatedById = new Map((payload?.updated_messages || []).map((message) => [messageIdentityKey(message), message]));
  const retainedMessages = previousMessages.filter((message) => !replacedIds.has(messageIdentityKey(message))).map((message) => {
    const update = updatedById.get(messageIdentityKey(message));
    updatedById.delete(messageIdentityKey(message));
    return update ? { ...update, ...(message._sparkleUntil ? { _sparkleUntil: message._sparkleUntil } : {}) } : message;
  });
  // When an edit targets an older unloaded original, the server also supplies
  // intervening messages so the next-page cursor still describes a contiguous range.
  retainedMessages.push(...updatedById.values());
  retainedMessages.sort((first, second) => messageChronologyKey(first).localeCompare(messageChronologyKey(second)));
  const messages = mergeRefreshedMessageTail(retainedMessages, freshMessages);
  const preservedOlderCount = Math.max(0, messages.length - freshMessages.length);
  const olderCount = Math.max(0, Number(payload?.older_count || 0) - preservedOlderCount);
  return {
    ...payload,
    messages,
    older_count: olderCount,
    has_more: Boolean(payload?.has_more) && olderCount > 0,
  };
}

function newMessageItemCount(previousMessages = [], nextMessages = [], backfilledMessages = []) {
  const previousKeys = new Set([...previousMessages, ...backfilledMessages].map(messageIdentityKey).filter(Boolean));
  return nextMessages.reduce((count, message) => {
    const key = messageIdentityKey(message);
    return count + (key && !previousKeys.has(key) ? 1 : 0);
  }, 0);
}

function sparkleNewInboundMessages(previousMessages = [], nextMessages = []) {
  const previousKeys = new Set(previousMessages.map(messageIdentityKey).filter(Boolean));
  const sparkleUntil = Date.now() + MESSAGE_SPARKLE_MS;
  return nextMessages.map((message) => {
    const key = messageIdentityKey(message);
    if (message.direction !== "inbound" || !key || previousKeys.has(key)) return message;
    return { ...message, _sparkleUntil: sparkleUntil };
  });
}

function trackInboundSoundKey(key, { play = false } = {}) {
  if (!key) return;
  if (!state.receiveSoundPrimed) {
    state.latestInboundSoundKey = key;
    state.receiveSoundPrimed = true;
    return;
  }
  if (key <= state.latestInboundSoundKey) return;
  state.latestInboundSoundKey = key;
  if (play) {
    playMessageSound("receive");
  }
}

async function performChangePoll({ force = false, passive = true } = {}) {
  const conversationId = state.currentConversationId;
  const payload = await api(`/api/refresh${refreshQuery()}`);
  const previous = state.refreshTokens || {};
  const previousConversationId = state.refreshConversationId;
  const hasPrevious = Object.keys(previous).length > 0;
  const nextTokens = payload.tokens || {};

  const bootstrapChanged = force || !hasPrevious || previous.bootstrap !== nextTokens.bootstrap;
  const listChanged =
    force || !hasPrevious || previous.list !== nextTokens.list || !conversationListMatchesCurrentFilters();
  const conversationChanged =
    Boolean(conversationId) &&
    state.currentConversationId === conversationId &&
    (force ||
      !hasPrevious ||
      Number(previousConversationId) !== Number(conversationId) ||
      previous.conversation !== nextTokens.conversation);

  const refreshes = [];
  let conversationRefresh = null;
  let listRefresh = null;
  if (conversationChanged && state.currentConversationId === conversationId) {
    conversationRefresh = refreshCurrentConversationStatus({ knownChanged: true, force, passive });
    refreshes.push(conversationRefresh);
  }
  if (listChanged) {
    // A failed filter change still needs a reload even with unchanged server
    // tokens. Let an existing request finish instead of superseding it on polls.
    listRefresh = state.isLoadingConversations || state.searchTimer
      ? Promise.resolve(false)
      : loadConversations({
          append: false,
          preserveScroll: true,
          limit: Math.max(80, state.conversations.length || 0),
          soundForNew: true,
        });
    refreshes.push(listRefresh);
  }
  if (bootstrapChanged) {
    refreshes.push(
      api("/api/bootstrap").then((bootstrap) => {
        state.bootstrap = bootstrap;
        applyRuntimeSettings();
        renderBootstrap();
      }),
    );
  }
  await Promise.all(refreshes);
  // Only consume a change token after its dependent reload succeeds. Failed
  // or superseded thread work retains the old conversation token so the next
  // poll retries instead of waiting for another database update.
  const conversationReconciled = !conversationRefresh || (await conversationRefresh) === true;
  const listReconciled = !listRefresh || (await listRefresh) === true;
  state.refreshTokens = {
    ...nextTokens,
    ...(listReconciled ? {} : { list: previous.list }),
    ...(conversationReconciled ? {} : { conversation: previous.conversation }),
  };
  state.refreshConversationId = conversationReconciled ? conversationId : previousConversationId;
}

function pollForChanges(options = {}) {
  const { force = false } = options;
  if (!state.bootstrap || document.hidden) return Promise.resolve();
  if (state.autoRefreshPromise) {
    if (!force || state.autoRefreshForceInFlight) return state.autoRefreshPromise;
    return state.autoRefreshPromise.catch(() => {}).then(() => pollForChanges(options));
  }

  clearAutoRefresh();
  state.autoRefreshForceInFlight = force;
  let request;
  request = performChangePoll(options).finally(() => {
    if (state.autoRefreshPromise !== request) return;
    state.autoRefreshPromise = null;
    state.autoRefreshForceInFlight = false;
    scheduleAutoRefresh();
  });
  state.autoRefreshPromise = request;
  return request;
}

async function refreshCurrentConversationStatus({ knownChanged = false, force = false, passive = false } = {}) {
  if (
    state.pendingConversationId ||
    state.openConversationController ||
    !state.currentConversationId ||
    (state.statusPollInFlight && !force && !knownChanged)
  ) {
    return false;
  }
  state.statusPollInFlight += 1;
  const requestSeq = ++state.threadRefreshSeq;
  const conversationId = state.currentConversationId;
  const wasNearBottom = isNearMessageBottom();
  const shouldStickToBottom = wasNearBottom;
  const mediaWasPlaying = messageMediaIsPlaying();
  const limit = Math.min(250, Math.max(80, state.messages.length || 0));
  let messageScrollMode = shouldStickToBottom ? "bottom" : "preserve";
  let observedConversationToken;
  let shouldCommitConversationToken = false;
  const commitObservedConversationToken = () => {
    if (!shouldCommitConversationToken) return;
    // Preserve list/bootstrap tokens because this path only reconciles the
    // currently open thread.
    state.refreshTokens = {
      ...(state.refreshTokens || {}),
      conversation: observedConversationToken,
    };
    state.refreshConversationId = conversationId;
    shouldCommitConversationToken = false;
  };
  try {
    if (!knownChanged && !force) {
      const refreshPayload = await api(`/api/refresh${refreshQuery()}`);
      if (requestSeq !== state.threadRefreshSeq || state.currentConversationId !== conversationId) return false;
      const previous = state.refreshTokens || {};
      const previousConversationId = state.refreshConversationId;
      const next = refreshPayload.tokens || {};
      if (
        Object.keys(previous).length &&
        Number(previousConversationId) === Number(conversationId) &&
        previous.conversation === next.conversation
      ) {
        return true;
      }
      // A thread-only status check must not consume list/bootstrap changes that
      // it does not reload. The main change poll will observe those tokens and
      // refresh the conversation rail on its next pass.
      if (!Object.keys(previous).length && !next.conversation) {
        return true;
      }
      observedConversationToken = next.conversation;
      shouldCommitConversationToken = true;
    }
    const freshPayload = await api(`/api/conversations/${conversationId}/messages?limit=${limit}${refreshedMessagesQuery(state.messages)}`);
    if (requestSeq !== state.threadRefreshSeq || state.currentConversationId !== conversationId) return false;
    const payload = mergeRefreshedThreadPayload(state.messages, freshPayload);
    const conversationChanged = !conversationPayloadMatchesState(payload);
    const messagesChanged = !messagePayloadMatchesState(payload);
    const participantMetadataChanged =
      participantMetadataSignature(payload.conversation) !== participantMetadataSignature(state.currentConversation);
    if (!conversationChanged && !messagesChanged) {
      commitObservedConversationToken();
      return true;
    }
    mergeConversationIntoLoadedState(payload.conversation);
    if (messagesChanged) {
      const newMessageCount = newMessageItemCount(state.messages, payload.messages, payload.updated_messages);
      const hasNewMessages = newMessageCount > 0;
      payload.messages = sparkleNewInboundMessages(state.messages, payload.messages);
      messageScrollMode = shouldStickToBottom ? "bottom" : "preserve";
      if (hasNewMessages && !wasNearBottom) {
        showNewMessagesAffordance(newMessageCount, conversationId);
      } else if (wasNearBottom) {
        clearNewMessagesAffordance();
      }
      trackInboundSoundKey(latestInboundSoundKeyFromMessages(payload.messages), { play: !(passive && mediaWasPlaying) });
      state.messages = messagesWithParticipantMetadata(payload.messages, payload.conversation);
      state.hasMoreMessages = payload.has_more;
      state.olderCount = payload.older_count;
    }
    if (conversationChanged || messagesChanged) {
      renderThreadHeader();
    }
    if (messagesChanged || participantMetadataChanged) {
      if (passive && mediaWasPlaying) {
        queuePendingPassiveMessageRender(messageScrollMode);
      } else {
        renderMessages(state.messages, messageScrollMode);
      }
    }
    if (payload.conversation) {
      renderConversations();
    }
    cacheCurrentThread();
    commitObservedConversationToken();
    return true;
  } finally {
    state.statusPollInFlight = Math.max(0, state.statusPollInFlight - 1);
    if (!state.statusPollInFlight) scheduleStatusPoll();
  }
}

function canUsePullRefresh() {
  return (
    isDetailsOverlayLayout() &&
    !document.body.classList.contains("mobile-thread-open") &&
    !document.body.classList.contains("details-overlay-open") &&
    !isAnyModalOpen() &&
    !state.selectedConversationIds.size &&
    !state.isRefreshingFromPull &&
    els.conversationList.scrollTop <= 0
  );
}

function isModalOpen(modal) {
  return Boolean(modal && !modal.classList.contains("hidden"));
}

function isAnyModalOpen() {
  return (
    isSetupWizardOpen() ||
    isModalOpen(els.settingsModal) ||
    isModalOpen(els.statsModal) ||
    isModalOpen(els.contactNameModal) ||
    isModalOpen(els.groupMembersModal) ||
    isModalOpen(els.messageEditHistoryModal) ||
    isModalOpen(els.scheduleModal) ||
    isModalOpen(els.faxModal)
  );
}

function nativePullRefreshBridge() {
  const bridge = window.SwitchboardAndroid;
  return bridge && typeof bridge.setPullRefreshEnabled === "function" ? bridge : null;
}

function nativePhoneContactsBridge() {
  const bridge = window.SwitchboardAndroid;
  return bridge && typeof bridge.syncPhoneContacts === "function" ? bridge : null;
}

function updateNativePhoneContactsAvailability() {
  if (!els.syncPhoneContactsButton) return;
  els.syncPhoneContactsButton.hidden = !nativePhoneContactsBridge();
}

function setPhoneContactsSyncing(syncing) {
  state.phoneContactsSyncing = syncing;
  if (els.syncPhoneContactsButton) {
    els.syncPhoneContactsButton.disabled = syncing;
  }
}

function parseNativePhoneContactsPayload(payload) {
  if (typeof payload === "string") {
    return JSON.parse(payload);
  }
  return payload || {};
}

async function handlePhoneContactsFromNative(payload) {
  const data = parseNativePhoneContactsPayload(payload);
  try {
    if (data.status === "permission_denied") {
      toast(t("contacts.phone_permission_denied"));
      return;
    }
    if (data.error) {
      throw new Error(data.error);
    }
    const contacts = Array.isArray(data.contacts) ? data.contacts : [];
    const response = await api("/api/contacts/phone", {
      method: "POST",
      body: JSON.stringify({ contacts }),
    });
    toast(t("contacts.synced", { count: response.synced?.contacts || 0 }));
    state.bootstrap = await api("/api/bootstrap");
    applyRuntimeSettings();
    renderBootstrap();
    await loadConversations({ append: false, preserveScroll: true, limit: Math.max(80, state.conversations.length || 0) });
    if (state.currentConversationId) {
      await refreshCurrentConversationStatus({ knownChanged: true, force: true, passive: true });
    }
    searchContacts();
  } finally {
    setPhoneContactsSyncing(false);
  }
}

function syncPhoneContactsFromDevice() {
  if (!confirmDiscardIdentityChanges()) return;
  const bridge = nativePhoneContactsBridge();
  if (!bridge) {
    toast(t("contacts.phone_unavailable"));
    return;
  }
  setPhoneContactsSyncing(true);
  try {
    bridge.syncPhoneContacts();
  } catch (error) {
    setPhoneContactsSyncing(false);
    toast(error.message || String(error));
  }
}

function syncNativePullRefreshEnabled() {
  const bridge = nativePullRefreshBridge();
  if (!bridge) return;
  bridge.setPullRefreshEnabled(canUsePullRefresh() || state.isRefreshingFromPull);
}

async function refreshForegroundData({ force = false, passive = true } = {}) {
  if (!state.bootstrap || state.foregroundRefreshInFlight || document.hidden) return;
  state.foregroundRefreshInFlight = true;
  try {
    await pollForChanges({ force, passive });
  } finally {
    state.foregroundRefreshInFlight = false;
  }
}

function setPullRefreshState(status, distance = 0) {
  if (!els.pullRefreshIndicator) return;
  if (nativePullRefreshBridge()) {
    els.pullRefreshIndicator.classList.remove("visible", "ready", "refreshing");
    els.pullRefreshIndicator.textContent = "";
    els.pullRefreshIndicator.style.transform = "translate3d(-50%, 0, 0)";
    return;
  }
  const visible = status !== "idle";
  const offset = Math.min(Math.max(distance, 0), 78);
  els.pullRefreshIndicator.classList.toggle("visible", visible);
  els.pullRefreshIndicator.classList.toggle("ready", status === "ready");
  els.pullRefreshIndicator.classList.toggle("refreshing", status === "refreshing");
  els.pullRefreshIndicator.textContent = "";
  els.pullRefreshIndicator.style.transform = visible
    ? `translate3d(-50%, ${offset}px, 0)`
    : "translate3d(-50%, 0, 0)";
}

async function refreshFromPull() {
  if (state.isRefreshingFromPull) return true;
  state.isRefreshingFromPull = true;
  syncNativePullRefreshEnabled();
  setPullRefreshState("refreshing", 72);
  try {
    await refreshForegroundData({ force: true });
    toast(t("refresh.updated"));
  } catch (error) {
    toast(error.message);
  } finally {
    state.isRefreshingFromPull = false;
    syncNativePullRefreshEnabled();
    window.setTimeout(() => setPullRefreshState("idle"), 250);
  }
  return true;
}

window.textingRefreshFromNativePull = () => {
  if (!canUsePullRefresh()) return false;
  refreshFromPull();
  return true;
};

function beginPullRefresh(event) {
  if (!event.touches || event.touches.length !== 1 || !isDetailsOverlayLayout()) return;
  if (nativePullRefreshBridge()) return;
  if (!canUsePullRefresh()) return;
  state.pullRefresh = {
    startY: event.touches[0].clientY,
    distance: 0,
    active: false,
  };
}

function movePullRefresh(event) {
  const pull = state.pullRefresh;
  if (!pull || !event.touches || event.touches.length !== 1) return;
  const dy = event.touches[0].clientY - pull.startY;
  if (dy <= 0) return;
  if (els.conversationList.scrollTop > 0) {
    state.pullRefresh = null;
    setPullRefreshState("idle");
    return;
  }
  pull.distance = Math.pow(dy, 0.82);
  pull.active = pull.distance > 12;
  if (!pull.active) return;
  event.preventDefault();
  setPullRefreshState(pull.distance > 68 ? "ready" : "pulling", pull.distance);
}

function endPullRefresh() {
  const pull = state.pullRefresh;
  state.pullRefresh = null;
  if (!pull?.active) {
    setPullRefreshState("idle");
    return;
  }
  if (pull.distance > 68) {
    refreshFromPull();
  } else {
    setPullRefreshState("idle");
  }
}

function conversationCursor() {
  const last = state.conversations[state.conversations.length - 1];
  if (!last) return "";
  const before = encodeURIComponent(last.sort_at || last.last_message_at || last.updated_at || "");
  return before ? `&before=${before}&before_id=${last.id}` : "";
}

function resizeColumn(side, deltaX, startWidths = state.columnWidths) {
  const next = { ...startWidths };
  if (side === "left") {
    next.left = startWidths.left + deltaX;
  } else {
    next.right = startWidths.right - deltaX;
  }
  state.columnWidths = next;
  applyColumnWidths();
}

function scheduleLayoutResizeWork({ syncColumns = false } = {}) {
  if (!state.layoutResizeViewportCaptured) {
    state.pendingLayoutViewportState = captureMessageViewportState({ preferStickyBottom: composerHasFocus() });
    state.layoutResizeViewportCaptured = true;
  }
  state.layoutResizeNeedsColumns ||= syncColumns;
  if (state.layoutResizeFrame !== null) return;
  state.layoutResizeFrame = requestAnimationFrame(() => {
    state.layoutResizeFrame = null;
    const viewportState = state.pendingLayoutViewportState;
    const shouldSyncColumns = state.layoutResizeNeedsColumns;
    state.pendingLayoutViewportState = null;
    state.layoutResizeViewportCaptured = false;
    state.layoutResizeNeedsColumns = false;
    if (shouldSyncColumns) {
      syncDetailsLayout();
      applyColumnWidths();
    }
    updateComposerOffset();
    if (viewportState) scheduleMessageViewportRestore(viewportState);
  });
}

function bindColumnResizers() {
  let drag = null;
  els.columnResizers.forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => {
      const side = handle.dataset.resizer;
      if (!isDesktopLayout() || (side === "right" && !isDetailColumnVisible())) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      drag = {
        side,
        pointerId: event.pointerId,
        startX: event.clientX,
        startWidths: { ...state.columnWidths },
      };
      document.body.classList.add("resizing-columns");
    });

    handle.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      const side = handle.dataset.resizer;
      if (!isDesktopLayout() || (side === "right" && !isDetailColumnVisible())) return;
      event.preventDefault();
      const amount = event.shiftKey ? 50 : 20;
      const direction = event.key === "ArrowRight" ? amount : -amount;
      resizeColumn(side, direction);
      saveColumnWidths();
    });
  });

  window.addEventListener("pointermove", (event) => {
    if (!drag) return;
    resizeColumn(drag.side, event.clientX - drag.startX, drag.startWidths);
  });

  const endDrag = (event) => {
    if (!drag) return;
    const handle = [...els.columnResizers].find((item) => item.dataset.resizer === drag.side);
    if (handle?.hasPointerCapture?.(drag.pointerId)) {
      handle.releasePointerCapture(drag.pointerId);
    }
    drag = null;
    document.body.classList.remove("resizing-columns");
    saveColumnWidths();
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", () => {
    if (state.pendingConversationId && !isDesktopLayout()) {
      cancelPendingConversationOpen();
    }
    scheduleLayoutResizeWork({ syncColumns: true });
  });
  if (window.ResizeObserver) {
    state.layoutResizeObserver = new ResizeObserver(() => scheduleLayoutResizeWork());
    [els.threadHeader, els.composer].filter(Boolean).forEach((element) => {
      state.layoutResizeObserver.observe(element);
    });
  }
}

async function loadConversations({ append = false, preserveScroll = false, limit = 80, soundForNew = false } = {}) {
  if (append && state.isLoadingConversations) return false;
  if (append && !conversationListMatchesCurrentFilters()) return false;
  if (append && !state.hasMoreConversations) return false;
  const requestSeq = ++state.conversationRequestSeq;
  state.isLoadingConversations = true;
  const previousScrollTop = els.conversationList.scrollTop;
  if (append) renderConversations();
  const rawSearchQuery = (els.conversationSearch.value || "").trim();
  const category = state.conversationCategory;
  if (!append) {
    state.loadingConversationSearchQuery = rawSearchQuery;
    if (rawSearchQuery) {
      state.pendingConversationSearch = true;
      renderConversations();
    } else {
      state.pendingConversationSearch = false;
    }
  }
  const query = encodeURIComponent(rawSearchQuery);
  const hidden = category === "hidden" ? "1" : "0";
  const unread = category === "unread" ? "1" : "0";
  const drafts = category === "drafts" ? `&drafts=1&local_draft_ids=${localDraftConversationIds().join(",")}` : "";
  const cursor = append ? conversationCursor() : "";
  const pageLimit = clamp(Math.round(Number(limit) || 80), 80, 200);
  const searchQueryIsCurrent = () =>
    category === state.conversationCategory && rawSearchQuery === (els.conversationSearch.value || "").trim();
  try {
    const payload = await api(`/api/conversations?limit=${pageLimit}&hidden=${hidden}&unread=${unread}&search=${query}${drafts}${cursor}`);
    if (requestSeq !== state.conversationRequestSeq) return false;
    if (!searchQueryIsCurrent()) return false;
    if (append) {
      const existing = new Set(state.conversations.map((conversation) => conversation.id));
      state.conversations = [
        ...state.conversations,
        ...payload.conversations.filter((conversation) => !existing.has(conversation.id)),
      ];
    } else {
      state.conversations = payload.conversations;
      state.loadedConversationSearchQuery = rawSearchQuery;
      state.loadedConversationCategory = category;
      trackInboundSoundKey(latestInboundSoundKeyFromConversations(state.conversations), { play: soundForNew });
    }
    state.hasMoreConversations = payload.has_more;
    return true;
  } finally {
    if (requestSeq === state.conversationRequestSeq) {
      state.isLoadingConversations = false;
      if (searchQueryIsCurrent()) {
        if (!append) {
          state.pendingConversationSearch = false;
          state.loadingConversationSearchQuery = "";
        }
        renderConversations();
        if (!append) {
          els.conversationList.scrollTop = preserveScroll ? previousScrollTop : 0;
        }
        syncNativePullRefreshEnabled();
      }
    }
  }
}

function cacheThreadPayload(conversationId, payload, viewport = {}) {
  const id = Number(conversationId);
  if (!id || !payload?.conversation) return;
  const entry = {
    conversation: payload.conversation,
    messages: payload.messages || [],
    has_more: Boolean(payload.has_more),
    older_count: Number(payload.older_count || 0),
    scrollTop: Math.max(0, Number(viewport.scrollTop) || 0),
    nearBottom: viewport.nearBottom !== false,
    anchor: viewport.anchor?.key ? { ...viewport.anchor } : null,
  };
  state.threadCache.delete(id);
  state.threadCache.set(id, entry);
  while (state.threadCache.size > THREAD_CACHE_LIMIT) {
    state.threadCache.delete(state.threadCache.keys().next().value);
  }
}

function cachedThreadPayload(conversationId) {
  const id = Number(conversationId);
  const entry = state.threadCache.get(id);
  if (!entry) return null;
  state.threadCache.delete(id);
  state.threadCache.set(id, entry);
  return entry;
}

function cacheCurrentThread() {
  if (
    !state.currentConversationId ||
    Number(state.threadLoadedConversationId) !== Number(state.currentConversationId) ||
    Number(state.currentConversation?.id) !== Number(state.currentConversationId)
  ) {
    return;
  }
  const nearBottom = isNearMessageBottom();
  const anchor = nearBottom ? null : captureMessageScrollAnchor() || state.messageScrollAnchor;
  cacheThreadPayload(
    state.currentConversationId,
    {
      conversation: state.currentConversation,
      messages: state.messages,
      has_more: state.hasMoreMessages,
      older_count: state.olderCount,
    },
    { scrollTop: els.messages.scrollTop, nearBottom, anchor },
  );
}

function applyThreadPayload(payload, conversationId) {
  state.currentConversationId = Number(conversationId);
  state.currentConversation = payload.conversation;
  state.messages = messagesWithParticipantMetadata(payload.messages || [], state.currentConversation);
  state.hasMoreMessages = Boolean(payload.has_more);
  state.olderCount = Number(payload.older_count || 0);
  state.threadLoadedConversationId = Number(conversationId);
}

function setThreadSwitchControlsInert(inert) {
  [els.threadHeader, els.recipientBar, els.messages, els.composer].filter(Boolean).forEach((element) => {
    element.toggleAttribute("inert", Boolean(inert));
  });
}

function reconcileReadConversationInUnreadList(conversationId) {
  const id = Number(conversationId);
  if (state.conversationCategory !== "unread" || !id) return false;
  const conversation = state.conversations.find((item) => Number(item.id) === id);
  if (!conversationIsRead(conversation)) return false;
  state.conversations = state.conversations.filter((item) => Number(item.id) !== id);
  return true;
}

function finishDesktopThreadSwitch(expectedConversationId, { renderList = true } = {}) {
  const expectedId = Number(expectedConversationId || 0);
  if (expectedId && expectedId !== Number(state.pendingConversationId)) return false;
  const openingConversationId = Number(state.pendingConversationId);
  const wasSwitching = Boolean(state.pendingConversationId) || els.threadPane.classList.contains("thread-switching");
  state.pendingConversationId = null;
  state.pendingConversationTargetMessageId = "";
  els.threadPane.classList.remove("thread-switching");
  els.threadPane.removeAttribute("aria-busy");
  setThreadSwitchControlsInert(false);
  reconcileReadConversationInUnreadList(openingConversationId);
  if (wasSwitching && renderList) {
    renderConversationsPreservingScroll();
    restoreConversationSwitchFocus(state.currentConversationId, openingConversationId);
  }
  return wasSwitching;
}

function beginDesktopThreadSwitch(conversationId, targetMessageId = "", { receiveFocus = false } = {}) {
  const activeElement = document.activeElement;
  if (
    receiveFocus ||
    (activeElement && els.conversationList.contains(activeElement)) ||
    (activeElement && els.threadPane.contains(activeElement))
  ) {
    state.pendingConversationShouldReceiveFocus = true;
  }
  reconcileReadConversationInUnreadList(state.pendingConversationId);
  state.pendingConversationId = Number(conversationId);
  state.pendingConversationTargetMessageId = String(targetMessageId || "");
  closeInlineContactNameEditor();
  els.threadPane.classList.add("thread-switching");
  els.threadPane.setAttribute("aria-busy", "true");
  if (activeElement && els.threadPane.contains(activeElement) && typeof activeElement.blur === "function") {
    activeElement.blur();
  }
  closeReactionMenu();
  setThreadSwitchControlsInert(true);
  renderConversationsPreservingScroll();
  focusPendingConversationRow();
  scrollActiveConversationIntoView();
}

function cancelPendingConversationOpen({ renderList = true, restorePoll = true } = {}) {
  if (!state.pendingConversationId) return false;
  state.openConversationController?.abort();
  state.openConversationController = null;
  state.openConversationSeq += 1;
  state.threadRefreshSeq += 1;
  finishDesktopThreadSwitch(undefined, { renderList });
  if (restorePoll) scheduleStatusPoll();
  return true;
}

function canStageDesktopThreadSwitch(conversationId, cached, targetMessageId = "") {
  const currentConversationId = Number(state.currentConversationId);
  const cachedHasTarget =
    Boolean(targetMessageId) &&
    Boolean(cached?.messages?.some((message) => String(message.id) === String(targetMessageId)));
  const needsDeferredPayload = !cached || (Boolean(targetMessageId) && !cachedHasTarget);
  return (
    isDesktopLayout() &&
    needsDeferredPayload &&
    Boolean(currentConversationId) &&
    Number(conversationId) !== currentConversationId &&
    Number(state.currentConversation?.id) === currentConversationId &&
    Number(state.threadLoadedConversationId) === currentConversationId &&
    Number(state.messageDomConversationId) === currentConversationId &&
    !els.threadPane.classList.contains("thread-loading")
  );
}

function restoreCachedThreadScroll(entry, requestSeq) {
  if (entry.nearBottom) return;
  const conversationId = state.currentConversationId;
  const renderGeneration = state.messageRenderGeneration;
  const userIntentGeneration = state.messageUserIntentGeneration;
  const restore = () => {
    if (
      requestSeq !== state.openConversationSeq ||
      conversationId !== state.currentConversationId ||
      renderGeneration !== state.messageRenderGeneration ||
      userIntentGeneration !== state.messageUserIntentGeneration
    ) {
      return;
    }
    restoreMessageScrollAnchor(entry.anchor, entry.scrollTop);
    state.messageUserScrolledAwayFromBottom = !isNearMessageBottom();
    if (state.messageUserScrolledAwayFromBottom) {
      state.messageScrollAnchor = entry.anchor || captureMessageScrollAnchor() || state.messageScrollAnchor;
    }
  };
  restore();
  requestAnimationFrame(restore);
}

function markConversationReadOnOpen(conversationId, conversation) {
  const id = Number(conversationId);
  if (!state.bootstrap?.mark_read_on_open || conversationIsRead(conversation)) return false;
  const watermarkReady =
    Number(state.renderedInboundConversationId) === id && state.renderedInboundWatermarkReady;
  if (!watermarkReady) return false;
  if (state.readOnOpenPendingIds.has(id)) return true;
  if (state.conversationReadMutationIds.has(id)) return false;
  state.readOnOpenPendingIds.add(id);
  const readPromise = setConversationRead(id, true, {
    silent: true,
    readThroughMessageId: state.renderedInboundMessageId,
    enforceReadThrough: true,
  });
  state.readOnOpenPromises.set(id, readPromise);
  readPromise.finally(() => {
    state.readOnOpenPendingIds.delete(id);
    if (state.readOnOpenPromises.get(id) === readPromise) state.readOnOpenPromises.delete(id);
  });
  return true;
}

async function openConversation(id, options = {}) {
  const updateHistory = options.updateHistory !== false;
  const focusConversation = options.focusConversation === true;
  const targetMessageId = options.targetMessageId ? String(options.targetMessageId) : "";
  const targetTerms = Array.isArray(options.searchTerms) ? options.searchTerms : [];
  const conversationId = Number(id);
  if (!conversationId) return;
  if (conversationId !== Number(state.currentConversationId) && isModalOpen(els.messageEditHistoryModal)) {
    closeMessageEditHistory();
  }
  if (
    conversationId === Number(state.pendingConversationId) &&
    targetMessageId === state.pendingConversationTargetMessageId
  ) {
    return;
  }
  const sameLoadedConversation =
    conversationId === Number(state.currentConversationId) &&
    conversationId === Number(state.threadLoadedConversationId);
  const retryingCachedConversation = sameLoadedConversation && state.threadRevalidationFailedIds.has(conversationId);
  if (
    sameLoadedConversation &&
    !retryingCachedConversation &&
    !targetMessageId
  ) {
    cancelPendingConversationOpen({ restorePoll: false });
    setMobileThreadOpen(true);
    if (updateHistory) pushMobileThreadState({ conversationId });
    scheduleStatusPoll();
    pollForChanges().catch((error) => toast(error.message));
    return;
  }
  clearStatusPoll();
  saveComposerDraftForCurrentRecipients();
  cacheCurrentThread();
  state.openConversationController?.abort();
  const controller = new AbortController();
  state.openConversationController = controller;
  const requestSeq = ++state.openConversationSeq;
  state.threadRefreshSeq += 1;
  const listConversation = state.conversations.find((item) => Number(item.id) === conversationId) || { id: conversationId };
  const cached = cachedThreadPayload(conversationId);
  const stageDesktopSwitch = canStageDesktopThreadSwitch(conversationId, cached, targetMessageId);
  if (stageDesktopSwitch) {
    beginDesktopThreadSwitch(conversationId, targetMessageId, { receiveFocus: focusConversation });
    setMobileThreadOpen(true);
  } else {
    const clearedDesktopSwitch = finishDesktopThreadSwitch(undefined, { renderList: false });
    state.searchTargetMessageId = targetMessageId;
    state.searchTargetTerms = targetMessageId ? targetTerms : [];
    if (retryingCachedConversation && cached) {
      if (clearedDesktopSwitch) {
        renderConversationsPreservingScroll();
        restoreConversationSwitchFocus(conversationId);
      }
      setMobileThreadOpen(true);
      if (updateHistory) pushMobileThreadState({ conversationId });
    } else {
      clearNewMessagesAffordance();
      invalidateMessageLayoutCorrections();
      state.messageUserScrolledAwayFromBottom = false;
      state.messageUserScrollIntent = false;
      state.currentConversationId = conversationId;
      if (cached) {
        applyThreadPayload(cached, conversationId);
      } else {
        state.currentConversation = listConversation;
        state.messages = [];
        state.hasMoreMessages = false;
        state.olderCount = 0;
        state.threadLoadedConversationId = null;
      }
      renderConversations();
      restoreConversationSwitchFocus(conversationId);
      scrollActiveConversationIntoView();
      renderThreadHeader();
      selectFromNumber(preferredReplyIdentity(state.currentConversation, state.messages));
      restoreComposerDraftForRecipients();
      if (cached) {
        renderMessages(state.messages, cached.nearBottom ? "bottom" : "restore", {
          anchor: cached.anchor,
          scrollTop: cached.scrollTop,
        });
        restoreCachedThreadScroll(cached, requestSeq);
        if (targetMessageId) scrollMessageRowIntoView(targetMessageId);
      } else {
        renderThreadLoadingState();
      }
      setMobileThreadOpen(true);
      if (updateHistory) pushMobileThreadState({ conversationId });
    }
  }
  let payload;
  try {
    payload = await api(`/api/conversations/${conversationId}/messages?limit=80${refreshedMessagesQuery(cached?.messages || [])}`, { signal: controller.signal });
    if (stageDesktopSwitch && targetMessageId) {
      payload = await expandThreadPayloadToMessage(payload, targetMessageId, {
        conversationId,
        signal: controller.signal,
        shouldContinue: () =>
          requestSeq === state.openConversationSeq &&
          Number(state.pendingConversationId) === conversationId,
      });
      if (
        requestSeq === state.openConversationSeq &&
        Number(state.pendingConversationId) === conversationId
      ) {
        const freshTail = await api(`/api/conversations/${conversationId}/messages?limit=80${refreshedMessagesQuery(payload.messages)}`, {
          signal: controller.signal,
        });
        payload = mergeRefreshedThreadPayload(payload.messages, freshTail);
      }
    }
  } catch (error) {
    if (error?.name === "AbortError" || requestSeq !== state.openConversationSeq) return;
    if (state.openConversationController === controller) state.openConversationController = null;
    if (stageDesktopSwitch) {
      finishDesktopThreadSwitch(conversationId);
    } else if (cached) {
      state.threadRevalidationFailedIds.add(conversationId);
      cacheCurrentThread();
    } else {
      renderThreadLoadError(error.message);
    }
    scheduleStatusPoll();
    throw error;
  }
  if (requestSeq !== state.openConversationSeq) return;
  if (stageDesktopSwitch && Number(state.pendingConversationId) !== conversationId) return;
  state.threadRevalidationFailedIds.delete(conversationId);
  const cachedMessages = stageDesktopSwitch ? cached?.messages || [] : state.messages;
  if (cached) payload = mergeRefreshedThreadPayload(cachedMessages, payload);
  const wasNearBottom = cached && !stageDesktopSwitch ? isNearMessageBottom() : true;
  const conversationChanged = !conversationPayloadMatchesState(payload);
  const messagesChanged = !messagePayloadMatchesState(payload);
  const newMessageCount = cached ? newMessageItemCount(cachedMessages, payload.messages, payload.updated_messages) : 0;
  if (stageDesktopSwitch) {
    state.searchTargetMessageId = targetMessageId;
    state.searchTargetTerms = targetMessageId ? targetTerms : [];
    clearNewMessagesAffordance();
    invalidateMessageLayoutCorrections();
    state.messageUserScrolledAwayFromBottom = false;
    state.messageUserScrollIntent = false;
  }
  applyThreadPayload(payload, conversationId);
  mergeThreadConversationFreshnessIntoList(payload.conversation);
  if (stageDesktopSwitch) {
    finishDesktopThreadSwitch(conversationId, { renderList: false });
    setMobileThreadOpen(true);
    if (updateHistory) pushMobileThreadState({ conversationId });
  }
  const confirmedReadPatch = state.conversationReadMutationResults.get(conversationId);
  const pendingReadPatch = state.conversationReadMutationTargets.get(conversationId);
  const activeReadPatch = confirmedReadPatch || pendingReadPatch;
  if (activeReadPatch) {
    mergeConversationReadPatchIntoLoadedState(conversationId, activeReadPatch);
    if (confirmedReadPatch) state.conversationReadMutationResults.delete(conversationId);
  }
  trackInboundSoundKey(latestInboundSoundKeyFromMessages(state.messages));
  selectFromNumber(preferredReplyIdentity(state.currentConversation, state.messages));
  // A non-staged switch already restored this conversation's draft before the
  // request began. Restoring it again now could overwrite text entered while
  // the request was in flight. Staged desktop switches keep the old thread
  // inert until this point, so they still need their one draft restoration.
  if (stageDesktopSwitch) {
    restoreComposerDraftForRecipients();
  }
  renderConversations();
  restoreConversationSwitchFocus(conversationId);
  scrollActiveConversationIntoView();
  renderThreadHeader();
  if (!cached || messagesChanged || targetMessageId) {
    const scrollMode = !cached || wasNearBottom ? "bottom" : "preserve";
    if (newMessageCount > 0 && !wasNearBottom) showNewMessagesAffordance(newMessageCount, conversationId);
    renderMessages(state.messages, scrollMode);
  } else if (conversationChanged) {
    finishThreadLoadingState();
  }
  if (targetMessageId) {
    let found = stageDesktopSwitch ? scrollMessageRowIntoView(targetMessageId) : false;
    if (!stageDesktopSwitch) {
      try {
        found = await revealMessageInThread(targetMessageId, {
          conversationId,
          requestSeq,
          signal: controller.signal,
        });
      } catch (error) {
        if (error?.name === "AbortError" || requestSeq !== state.openConversationSeq) return;
        if (state.openConversationController === controller) state.openConversationController = null;
        scheduleStatusPoll();
        throw error;
      }
      if (requestSeq !== state.openConversationSeq) return;
    }
    if (!found) toast("That matching message is no longer available.");
  }
  markConversationReadOnOpen(conversationId, state.currentConversation);
  cacheCurrentThread();
  if (state.openConversationController === controller) state.openConversationController = null;
  scheduleStatusPoll();
  pollForChanges().catch((error) => toast(error.message));
}

async function openAdjacentConversation(offset) {
  if (!state.conversations.length) return;
  const navigationConversationId = Number(state.pendingConversationId || state.currentConversationId);
  const currentIndex = state.conversations.findIndex(
    (conversation) => Number(conversation.id) === navigationConversationId,
  );
  const baseIndex = currentIndex >= 0 ? currentIndex : 0;
  const nextIndex = clamp(baseIndex + offset, 0, state.conversations.length - 1);
  const next = state.conversations[nextIndex];
  if (next && Number(next.id) !== navigationConversationId) {
    await openConversation(next.id, { focusConversation: true });
  }
}

async function setCurrentConversationArchived(archived) {
  if (state.pendingConversationId || !state.currentConversationId) return;
  els.archiveButton.disabled = true;
  try {
    await api(`/api/conversations/${state.currentConversationId}/archive`, {
      method: "POST",
      body: JSON.stringify({ archived }),
    });
    state.bootstrap = await api("/api/bootstrap");
    applyRuntimeSettings();
    renderBootstrap();
    await loadConversations({ append: false });
    const next = state.conversations[0];
    if (next) {
      await openConversation(next.id);
    } else {
      startNewConversation();
    }
    toast(archived ? t("conversation.archived") : t("conversation.unarchived"));
  } catch (error) {
    toast(error.message);
    renderThreadHeader();
  }
}

async function setConversationRead(
  conversationId,
  dealt,
  { silent = false, allowPending = false, readThroughMessageId, enforceReadThrough = false } = {},
) {
  conversationId = Number(conversationId);
  if (!conversationId) return false;
  const pendingConversationId = Number(state.pendingConversationId);
  if (pendingConversationId && (!allowPending || pendingConversationId !== conversationId)) return false;
  if (state.conversationReadMutationIds.has(conversationId)) return false;
  state.conversationReadMutationIds.add(conversationId);
  state.conversationReadMutationResults.delete(conversationId);
  const listContext = {
    category: state.conversationCategory,
    search: (els.conversationSearch?.value || "").trim(),
  };
  const listIndex = state.conversations.findIndex((conversation) => Number(conversation.id) === conversationId);
  const previousListConversation = listIndex >= 0 ? { ...state.conversations[listIndex] } : null;
  const previousCurrentConversation =
    state.currentConversation && Number(state.currentConversation.id) === conversationId ? { ...state.currentConversation } : null;
  const timestamp = localIsoTimestamp();
  const optimisticBase = previousCurrentConversation || previousListConversation || { id: conversationId };
  const previousReadPatch = conversationReadPatch(optimisticBase);
  const lastMessageTime =
    optimisticBase.last_occurred_at || optimisticBase.last_message_at || optimisticBase.sort_at || timestamp;
  const optimisticReadPatch = {
    id: conversationId,
    dealt_with_at: dealt ? lastMessageTime : optimisticBase.dealt_with_at || "",
    manual_unread_at: dealt ? null : timestamp,
  };
  const guardedRead = dealt && enforceReadThrough;
  if (!guardedRead) {
    state.conversationReadMutationTargets.set(conversationId, optimisticReadPatch);
    mergeConversationReadPatchIntoLoadedState(conversationId, optimisticReadPatch);
    if (
      state.conversationCategory === "unread" &&
      dealt &&
      Number(state.pendingConversationId) !== conversationId
    ) {
      state.conversations = state.conversations.filter((conversation) => Number(conversation.id) !== conversationId);
    }
  }
  renderConversationsPreservingScroll();
  focusPendingConversationRow();
  if (Number(state.currentConversationId) === conversationId) renderThreadHeader();
  try {
    const requestBody = { dealt };
    if (guardedRead) requestBody.read_through_message_id = readThroughMessageId ?? null;
    const payload = await api(`/api/conversations/${conversationId}/dealt`, {
      method: "POST",
      body: JSON.stringify(requestBody),
    });
    const confirmedReadPatch = {
      ...conversationReadPatch(payload.conversation),
      id: conversationId,
    };
    if (guardedRead && payload.read_applied === false) {
      mergeConversationReadPatchIntoLoadedState(conversationId, confirmedReadPatch);
      syncUnreadConversationCount(payload.unread_count);
      renderConversationsPreservingScroll();
      focusPendingConversationRow();
      if (Number(state.currentConversationId) === conversationId) renderThreadHeader();
      if (!silent) toast(t("conversation.newer_message_unread"));
      return false;
    }
    state.conversationReadMutationResults.set(conversationId, confirmedReadPatch);
    while (state.conversationReadMutationResults.size > 100) {
      state.conversationReadMutationResults.delete(state.conversationReadMutationResults.keys().next().value);
    }
    const isCurrent = mergeConversationReadPatchIntoLoadedState(conversationId, confirmedReadPatch);
    if (!syncUnreadConversationCount(payload.unread_count)) {
      state.bootstrap = await api("/api/bootstrap");
      applyRuntimeSettings();
      renderBootstrap();
    }
    if (
      state.conversationCategory === "unread" &&
      dealt &&
      conversationIsRead(payload.conversation) &&
      Number(state.pendingConversationId) !== conversationId
    ) {
      state.conversations = state.conversations.filter((conversation) => Number(conversation.id) !== conversationId);
    }
    renderConversationsPreservingScroll();
    focusPendingConversationRow();
    if (isCurrent) {
      renderThreadHeader();
    }
    if (!silent) {
      toast(dealt ? t("conversation.marked_read") : t("conversation.marked_unread"));
    }
    if (Number(state.currentConversationId) === conversationId) cacheCurrentThread();
    return true;
  } catch (error) {
    state.conversationReadMutationResults.delete(conversationId);
    const currentIndex = state.conversations.findIndex((conversation) => Number(conversation.id) === conversationId);
    mergeConversationReadPatchIntoLoadedState(conversationId, previousReadPatch);
    const listContextIsCurrent =
      state.conversationCategory === listContext.category &&
      (els.conversationSearch?.value || "").trim() === listContext.search;
    if (previousListConversation && currentIndex < 0 && listContextIsCurrent) {
      const rollbackBase =
        Number(state.currentConversationId) === conversationId && state.currentConversation
          ? state.currentConversation
          : previousListConversation;
      const insertAt = listIndex >= 0 ? Math.min(listIndex, state.conversations.length) : 0;
      state.conversations.splice(insertAt, 0, applyConversationReadPatch(rollbackBase, previousReadPatch));
    }
    toast(error.message);
    renderConversationsPreservingScroll();
    focusPendingConversationRow();
    return false;
  } finally {
    state.conversationReadMutationIds.delete(conversationId);
    state.conversationReadMutationTargets.delete(conversationId);
    if (state.currentConversationId === conversationId) renderThreadHeader();
  }
}

async function setCurrentConversationRead(dealt, { silent = false, requireRenderedWatermark = false } = {}) {
  if (state.pendingConversationId || !state.currentConversationId) return false;
  const watermarkReady =
    Number(state.renderedInboundConversationId) === Number(state.currentConversationId) &&
    state.renderedInboundWatermarkReady;
  if (dealt && requireRenderedWatermark && !watermarkReady) return false;
  return setConversationRead(state.currentConversationId, dealt, {
    silent,
    readThroughMessageId: state.renderedInboundMessageId,
    enforceReadThrough: dealt && requireRenderedWatermark,
  });
}

async function toggleCurrentConversationRead() {
  const conversation =
    state.currentConversation && Number(state.currentConversation.id) === Number(state.currentConversationId)
      ? state.currentConversation
      : state.conversations.find((item) => Number(item.id) === Number(state.currentConversationId));
  const shouldMarkRead = !conversationIsRead(conversation);
  await setCurrentConversationRead(shouldMarkRead, { requireRenderedWatermark: shouldMarkRead });
}

async function loadOlderMessages({ render = true, scrollMode = "preserve", schedulePoll = true, signal } = {}) {
  if (state.pendingConversationId) return 0;
  if (schedulePoll) clearStatusPoll();
  try {
    if (!state.currentConversationId || !state.messages.length || !state.hasMoreMessages) return 0;
    const conversationId = Number(state.currentConversationId);
    const oldest = state.messages[0];
    const before = encodeURIComponent(oldest.occurred_at);
    const payload = await api(
      `/api/conversations/${conversationId}/messages?limit=80&before=${before}&before_id=${oldest.id}`,
      { signal },
    );
    if (conversationId !== Number(state.currentConversationId)) return 0;
    state.messages = [...payload.messages, ...state.messages];
    state.hasMoreMessages = payload.has_more;
    state.olderCount = payload.older_count;
    if (render) {
      renderMessages(state.messages, scrollMode);
    }
    cacheCurrentThread();
    return payload.messages.length;
  } finally {
    if (schedulePoll) scheduleStatusPoll();
  }
}

function startNewConversation(options = {}) {
  const updateHistory = options.updateHistory !== false;
  clearStatusPoll();
  saveComposerDraftForCurrentRecipients();
  cacheCurrentThread();
  state.openConversationController?.abort();
  state.openConversationController = null;
  state.openConversationSeq += 1;
  state.threadRefreshSeq += 1;
  finishDesktopThreadSwitch(undefined, { renderList: false });
  state.pendingConversationShouldReceiveFocus = false;
  invalidateMessageLayoutCorrections();
  clearNewMessagesAffordance();
  if (updateHistory) {
    pushMobileThreadState({ draft: true });
  }
  state.currentConversationId = null;
  state.currentConversation = null;
  state.threadLoadedConversationId = null;
  state.messages = [];
  state.hasMoreMessages = false;
  state.olderCount = 0;
  setMobileThreadOpen(true);
  state.recipientDraft = [];
  state.recipientDraftLabels = {};
  state.uploadedMedia = [];
  clearRecipientSuggestions();
  state.draftMatchSeq += 1;
  els.messageText.value = "";
  els.mediaUrls.value = "";
  selectFromNumber(els.fromNumber.value || state.bootstrap?.default_identity);
  renderUploadedMedia();
  updateMessageCounter();
  showComposerError("");
  renderConversations();
  renderThreadHeader();
  renderMessages([]);
  if (options.focusRecipient !== false) els.recipientInput.focus();
}

async function matchExistingGroupDraft() {
  const recipients = [...state.recipientDraft];
  if (state.currentConversation || recipients.length < 2) return;
  const seq = ++state.draftMatchSeq;
  const query = recipients.map((phone) => `recipient=${encodeURIComponent(phone)}`).join("&");
  try {
    const payload = await api(`/api/conversations/match?${query}`);
    const unchanged =
      seq === state.draftMatchSeq &&
      !state.currentConversation &&
      recipients.length === state.recipientDraft.length &&
      recipients.every((phone, index) => phone === state.recipientDraft[index]);
    if (unchanged && payload.conversation?.id) {
      toast(t("conversation.existing_group"));
      await openConversation(payload.conversation.id);
    }
  } catch (error) {
    toast(error.message);
  }
}

function addRecipient(raw, displayName = "") {
  const phone = normalizeDraftPhone(raw);
  if (!isUsableDraftPhone(phone)) {
    toast(t("recipient.needs_phone"));
    return;
  }
  const label = usefulContactName(phone, displayName);
  preserveDraftAcrossRecipientChange(() => {
    if (!state.recipientDraft.includes(phone)) {
      state.recipientDraft.push(phone);
    }
    if (label) {
      state.recipientDraftLabels[phone] = label;
    }
  });
  els.recipientInput.value = "";
  clearRecipientSuggestions();
  renderRecipientDraft();
  renderThreadHeader();
  matchExistingGroupDraft();
}

function removeRecipient(phone) {
  preserveDraftAcrossRecipientChange(() => {
    state.recipientDraft = state.recipientDraft.filter((item) => item !== phone);
    delete state.recipientDraftLabels[phone];
  });
  state.draftMatchSeq += 1;
  renderRecipientDraft();
  renderThreadHeader();
}

function commitPendingRecipientInput() {
  if (state.currentConversation && Number(state.currentConversation.id) === Number(state.currentConversationId)) return true;
  const raw = els.recipientInput.value.trim();
  if (!raw) return true;
  const phone = normalizeDraftPhone(raw);
  if (!isUsableDraftPhone(phone)) {
    toast(t("recipient.needs_phone"));
    return false;
  }
  addRecipient(phone);
  return true;
}

function currentRecipients() {
  if (state.currentConversation && Number(state.currentConversation.id) === Number(state.currentConversationId)) {
    return (state.currentConversation.participants || [])
      .filter((p) => p.role === "participant")
      .map((p) => p.phone_number);
  }
  return state.recipientDraft;
}

function currentComposerDraft() {
  const text = els.messageText.value.trim();
  const mediaUrls = els.mediaUrls.value
    .split(/[\n,]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  mediaUrls.push(...state.uploadedMedia.map((item) => item.url).filter(Boolean));
  return {
    conversation_id: state.currentConversationId,
    from_number: els.fromNumber.value,
    to_numbers: currentRecipients(),
    text,
    media_urls: mediaUrls,
  };
}

function validateComposerDraft(draft) {
  if (!draft.to_numbers.length) {
    toast(t("recipient.add_one"));
    return false;
  }
  if (!draft.text && !draft.media_urls.length) {
    showComposerError(t("composer.requires_content"));
    toast(t("composer.requires_content"));
    return false;
  }
  return true;
}

function clearComposerDraft() {
  deleteSavedComposerDraft();
  els.messageText.value = "";
  els.mediaUrls.value = "";
  state.uploadedMedia = [];
  renderUploadedMedia();
  updateMessageCounter();
  renderConversationsPreservingScroll();
}

function composerSnapshot() {
  return {
    text: els.messageText.value,
    mediaUrls: els.mediaUrls.value,
    uploadedMedia: state.uploadedMedia.map((item) => ({ ...item })),
    fromNumber: els.fromNumber.value,
    conversationId: Number(state.currentConversationId) || null,
    recipientLabels: { ...state.recipientDraftLabels },
  };
}

function composerIsEmpty() {
  return !els.messageText.value && !els.mediaUrls.value && !state.uploadedMedia.length;
}

function restoreComposerSnapshot(snapshot, { onlyIfEmpty = true } = {}) {
  if (!snapshot || (onlyIfEmpty && !composerIsEmpty())) return;
  els.messageText.value = snapshot.text || "";
  els.mediaUrls.value = snapshot.mediaUrls || "";
  state.uploadedMedia = (snapshot.uploadedMedia || []).map((item) => ({ ...item }));
  if (snapshot.fromNumber && [...els.fromNumber.options].some((option) => option.value === snapshot.fromNumber)) {
    selectFromNumber(snapshot.fromNumber);
  }
  renderUploadedMedia();
  updateMessageCounter();
  saveAndRenderComposerDraftForCurrentRecipients();
}

function normalizedDraftRecipients(recipients = currentRecipients()) {
  return [...new Set((recipients || []).map((phone) => normalizeDraftPhone(phone)).filter(isUsableDraftPhone))].sort();
}

function composerDraftKey(recipients = currentRecipients()) {
  return normalizedDraftRecipients(recipients).join("|");
}

function composerSnapshotHasContent(snapshot) {
  return Boolean(
    String(snapshot?.text || "").trim() || String(snapshot?.mediaUrls || "").trim() || snapshot?.uploadedMedia?.length,
  );
}

function saveComposerSnapshotForKey(key, snapshot) {
  if (!key) return;
  if (composerSnapshotHasContent(snapshot)) {
    state.composerDraftsByRecipient.set(key, snapshot);
  } else {
    state.composerDraftsByRecipient.delete(key);
  }
}

function saveComposerDraftForCurrentRecipients() {
  const key = composerDraftKey();
  if (!key) return false;
  const previous = state.composerDraftsByRecipient.get(key);
  const snapshot = composerSnapshot();
  saveComposerSnapshotForKey(key, snapshot);
  return composerSnapshotHasContent(previous) || composerSnapshotHasContent(snapshot);
}

function saveAndRenderComposerDraftForCurrentRecipients() {
  if (saveComposerDraftForCurrentRecipients()) {
    renderConversationsPreservingScroll();
  }
}

function saveAndRenderComposerDraftIfComposerBlurred() {
  if (!composerHasFocusWithin()) {
    saveAndRenderComposerDraftForCurrentRecipients();
  }
}

function deleteSavedComposerDraft(recipients = currentRecipients()) {
  const key = composerDraftKey(recipients);
  if (key) state.composerDraftsByRecipient.delete(key);
}

function restoreComposerDraftForRecipients(recipients = currentRecipients()) {
  const key = composerDraftKey(recipients);
  const snapshot = key ? state.composerDraftsByRecipient.get(key) : null;
  if (snapshot) {
    restoreComposerSnapshot(snapshot, { onlyIfEmpty: false });
    return;
  }
  els.messageText.value = "";
  els.mediaUrls.value = "";
  state.uploadedMedia = [];
  renderUploadedMedia();
  updateMessageCounter();
}

function preserveDraftAcrossRecipientChange(changeRecipients) {
  const previousKey = composerDraftKey();
  const snapshot = composerSnapshot();
  changeRecipients();
  const nextKey = composerDraftKey();
  if (previousKey && previousKey !== nextKey) {
    saveComposerSnapshotForKey(previousKey, snapshot);
  }
  if (nextKey && previousKey !== nextKey && state.composerDraftsByRecipient.has(nextKey)) {
    restoreComposerDraftForRecipients();
  } else if (nextKey && previousKey !== nextKey) {
    saveComposerSnapshotForKey(nextKey, snapshot);
  }
  renderConversationsPreservingScroll();
}

function filenameFromUrl(value) {
  const raw = String(value || "");
  if (!raw) return "";
  try {
    const url = new URL(raw, window.location.href);
    return decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "");
  } catch {
    return decodeURIComponent(raw.split(/[?#]/, 1)[0].split("/").filter(Boolean).pop() || "");
  }
}

function localIsoTimestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}:${pad(date.getSeconds())}`;
}

function optimisticAttachmentsFromDraft(draft, uploadedMedia = []) {
  const uploadedByUrl = new Map(uploadedMedia.filter((item) => item.url).map((item) => [item.url, item]));
  return draft.media_urls.map((url, index) => {
    const upload = uploadedByUrl.get(url) || {};
    return {
      id: `optimistic-attachment-${Date.now()}-${index}`,
      remote_url: url,
      filename: upload.original_filename || upload.filename || filenameFromUrl(url) || t("attachment.file"),
      content_type: upload.content_type || "",
      source: upload.url ? "upload" : "remote",
    };
  });
}

function applyOptimisticOutgoingMessage(draft, snapshot, { scrollMode = "bottom" } = {}) {
  const timestamp = localIsoTimestamp();
  const identity = activeIdentity();
  const optimisticId = `optimistic-${Date.now()}`;
  const message = {
    id: optimisticId,
    conversation_id: draft.conversation_id,
    direction: "outbound",
    from_number: draft.from_number,
    from_display: identity?.label || phoneDisplay(draft.from_number),
    to_numbers: [...draft.to_numbers],
    text: draft.text,
    attachments: optimisticAttachmentsFromDraft(draft, snapshot?.uploadedMedia || []),
    message_type: draft.media_urls.length ? "mms" : "sms",
    occurred_at: timestamp,
    source: "optimistic",
    status: "sending",
    status_kind: "neutral",
    status_label: t("status.sending"),
    status_detail: "",
    identity_label: identity?.label || "",
    identity_color: identity?.color || "",
    _sparkleUntil: Date.now() + MESSAGE_SPARKLE_MS,
  };
  state.messages = [...state.messages, message];
  renderMessages(state.messages, scrollMode);
  if (draft.conversation_id) {
    mergeConversationIntoLoadedState({
      id: draft.conversation_id,
      last_text: draft.text,
      last_message_type: message.message_type,
      last_direction: "outbound",
      last_from_number: draft.from_number,
      last_to_numbers: [...draft.to_numbers],
      last_occurred_at: timestamp,
      sort_at: timestamp,
      last_status: "sending",
      last_status_kind: "neutral",
      last_status_label: t("status.sending"),
      last_status_detail: "",
      needs_attention: 0,
      manual_unread_at: null,
    });
    markLoadedConversationRead(draft.conversation_id);
    renderThreadHeader();
    renderConversations();
  }
  return optimisticId;
}

function sendContextIsActive(context) {
  if (context.conversationId) return Number(state.currentConversationId) === context.conversationId;
  return (
    !state.currentConversationId &&
    state.openConversationSeq === context.openConversationSeq &&
    composerDraftKey() === context.recipientKey
  );
}

function restoreFailedSendDraft(context, snapshot) {
  const existing = context.recipientKey ? state.composerDraftsByRecipient.get(context.recipientKey) : null;
  const active = sendContextIsActive(context);
  if (active && composerIsEmpty()) {
    restoreComposerSnapshot(snapshot);
    return;
  }
  if (context.recipientKey && !composerSnapshotHasContent(existing)) {
    saveComposerSnapshotForKey(context.recipientKey, snapshot);
  }
  renderConversationsPreservingScroll();
}

function markOptimisticMessageFailed(optimisticId, detail, conversationId, { active = false } = {}) {
  const failureDetail = detail || t("message.send_failed");
  const failureUpdate = (message) => ({
      ...message,
      status: "delivery_failed",
      status_kind: "failed",
      status_label: t("status.delivery_failed"),
      status_detail: failureDetail,
    });
  const wasNearBottom = active && isNearMessageBottom();
  let activeChanged = false;
  if (active) {
    state.messages = state.messages.map((message) => {
      if (message.id !== optimisticId) return message;
      activeChanged = true;
      return failureUpdate(message);
    });
    if (activeChanged) renderMessages(state.messages, wasNearBottom ? "bottom" : "preserve");
  }
  const id = Number(conversationId);
  const conversationUpdate = {
    id,
    last_status: "delivery_failed",
    last_status_kind: "failed",
    last_status_label: t("status.delivery_failed"),
    last_status_detail: failureDetail,
  };
  const cached = id ? state.threadCache.get(id) : null;
  if (cached) {
    const messages = cached.messages.map((message) => (message.id === optimisticId ? failureUpdate(message) : message));
    state.threadCache.set(id, {
      ...cached,
      messages,
      conversation: { ...cached.conversation, ...conversationUpdate },
    });
  }
  if (id) {
    mergeConversationIntoLoadedState({
      ...conversationUpdate,
    });
    if (active) renderThreadHeader();
  }
  renderConversations();
}

function retryDraftFromMessage(message) {
  const attachments = Array.isArray(message?.attachments) ? message.attachments : [];
  const mediaUrls = attachments.map((attachment) => String(attachment?.remote_url || "").trim()).filter(Boolean);
  if (mediaUrls.length !== attachments.length) {
    throw new Error(t("message.retry_media_unavailable"));
  }
  const toNumbers = Array.isArray(message?.to_numbers)
    ? message.to_numbers.map((number) => String(number || "").trim()).filter(Boolean)
    : [];
  const draft = {
    conversation_id: Number(message?.conversation_id || state.currentConversationId) || null,
    from_number: String(message?.from_number || "").trim(),
    to_numbers: toNumbers,
    text: String(message?.text || ""),
    media_urls: mediaUrls,
  };
  if (!draft.to_numbers.length) throw new Error(t("recipient.add_one"));
  if (!draft.text && !draft.media_urls.length) throw new Error(t("composer.requires_content"));
  return draft;
}

async function retryFailedMessage(messageId, button) {
  const message = messageById(messageId);
  if (!messageCanBeRetried(message)) return;
  const retryKey = String(message.id);
  if (state.retryingMessageIds.has(retryKey)) return;
  let draft;
  try {
    draft = retryDraftFromMessage(message);
  } catch (error) {
    toast(error.message);
    return;
  }
  state.retryingMessageIds.add(retryKey);
  if (button) {
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = t("message.retrying");
  }
  let sendSucceeded = false;
  try {
    const payload = await api("/api/messages", {
      method: "POST",
      body: JSON.stringify(draft),
    });
    sendSucceeded = true;
    const sentConversationId = Number(payload.conversation?.id || draft.conversation_id || 0);
    if (message.source === "optimistic") {
      confirmOptimisticMessage(message.id, sentConversationId || draft.conversation_id, payload, {
        active: Number(state.currentConversationId) === Number(draft.conversation_id),
      });
    }
    playMessageSound("send");
    if (payload.conversation) mergeConversationIntoLoadedState(payload.conversation);
    if (sentConversationId) markLoadedConversationRead(sentConversationId);
    syncUnreadConversationCount(payload.unread_count);
    if (sentConversationId === Number(state.currentConversationId)) renderThreadHeader();
    renderConversations();
    await Promise.all([
      loadConversations({ preserveScroll: true }),
      sentConversationId === Number(state.currentConversationId)
        ? refreshCurrentConversationStatus({ knownChanged: true, force: true })
        : Promise.resolve(),
    ]);
    if (!state.currentConversationId && sentConversationId) await openConversation(sentConversationId);
    toast(t("message.retried"));
  } catch (error) {
    if (sendSucceeded) scheduleStatusPoll();
    toast(error.message);
  } finally {
    state.retryingMessageIds.delete(retryKey);
    const activeButton = messageRowById(retryKey)?.querySelector("[data-retry-message-id]");
    if (activeButton) {
      activeButton.disabled = false;
      activeButton.removeAttribute("aria-busy");
      activeButton.textContent = t("message.retry");
    }
  }
}

async function sendCurrentMessage() {
  if (state.pendingConversationId) return;
  if (!commitPendingRecipientInput()) return;
  const draft = currentComposerDraft();
  if (!validateComposerDraft(draft)) return;
  const snapshot = composerSnapshot();
  const sendContext = {
    conversationId: Number(draft.conversation_id) || null,
    recipientKey: composerDraftKey(draft.to_numbers),
    openConversationSeq: state.openConversationSeq,
  };
  const optimisticMessageId = applyOptimisticOutgoingMessage(draft, snapshot);
  clearComposerDraft();
  showComposerError("");
  els.sendButton.disabled = true;
  let sendSucceeded = false;
  try {
    const payload = await api("/api/messages", {
      method: "POST",
      body: JSON.stringify(draft),
    });
    sendSucceeded = true;
    const sentConversationId = Number(payload.conversation?.id || draft.conversation_id || 0);
    confirmOptimisticMessage(optimisticMessageId, sentConversationId || sendContext.conversationId, payload, {
      active: sendContextIsActive(sendContext),
    });
    playMessageSound("send");
    if (payload.conversation) {
      mergeConversationIntoLoadedState(payload.conversation);
    }
    if (sentConversationId) markLoadedConversationRead(sentConversationId);
    syncUnreadConversationCount(payload.unread_count);
    if (sentConversationId === Number(state.currentConversationId)) {
      renderThreadHeader();
    }
    renderConversations();
    const listRefresh = loadConversations({ preserveScroll: true });
    const shouldRefreshActiveThread = sentConversationId === Number(state.currentConversationId);
    const threadRefresh = shouldRefreshActiveThread
      ? refreshCurrentConversationStatus({ knownChanged: true, force: true })
      : Promise.resolve();
    await Promise.all([listRefresh, threadRefresh]);
    if (!state.currentConversationId && sentConversationId) {
      await openConversation(sentConversationId);
    }
  } catch (error) {
    if (sendSucceeded) {
      scheduleStatusPoll();
      toast(error.message);
      return;
    }
    const active = sendContextIsActive(sendContext);
    markOptimisticMessageFailed(optimisticMessageId, error.message, sendContext.conversationId, { active });
    restoreFailedSendDraft(sendContext, snapshot);
    if (active) showComposerError(error.message);
    toast(error.message);
  } finally {
    els.sendButton.disabled = false;
  }
}

function dateTimeLocalValue(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return [
    date.getFullYear(),
    "-",
    pad(date.getMonth() + 1),
    "-",
    pad(date.getDate()),
    "T",
    pad(date.getHours()),
    ":",
    pad(date.getMinutes()),
  ].join("");
}

function defaultScheduleDate() {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setSeconds(0, 0);
  const minutes = date.getMinutes();
  const rounded = Math.ceil(minutes / 5) * 5;
  date.setMinutes(rounded);
  return date;
}

function savedScheduleTime() {
  const value = localStorage.getItem(SCHEDULE_TIME_KEY) || "";
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date <= new Date()) return "";
  return value;
}

function rememberScheduleTime(value) {
  if (value) {
    localStorage.setItem(SCHEDULE_TIME_KEY, value);
  }
}

function setScheduleModalOpen(open) {
  els.scheduleModal.classList.toggle("hidden", !open);
  syncNativePullRefreshEnabled();
  if (open) {
    const defaultDate = defaultScheduleDate();
    els.scheduleTime.min = dateTimeLocalValue(new Date(Date.now() + 60 * 1000));
    const activeValue = els.scheduleTime.value || savedScheduleTime();
    if (activeValue && new Date(activeValue) > new Date()) {
      els.scheduleTime.value = activeValue;
    } else {
      els.scheduleTime.value = dateTimeLocalValue(defaultDate);
    }
    requestAnimationFrame(() => els.scheduleTime.focus());
  }
}

function openScheduleModal() {
  if (!commitPendingRecipientInput()) return;
  const draft = currentComposerDraft();
  if (!validateComposerDraft(draft)) return;
  showComposerError("");
  setScheduleModalOpen(true);
}

function closeScheduleModal() {
  setScheduleModalOpen(false);
}

async function scheduleCurrentMessage(event) {
  event.preventDefault();
  if (!commitPendingRecipientInput()) return;
  const draft = currentComposerDraft();
  if (!validateComposerDraft(draft)) return;
  if (!els.scheduleTime.value) {
    toast(t("schedule.choose_time"));
    return;
  }
  const scheduledDate = new Date(els.scheduleTime.value);
  if (Number.isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
    toast(t("schedule.future_time"));
    return;
  }
  showComposerError("");
  els.sendButton.disabled = true;
  try {
    const payload = await api("/api/messages/schedule", {
      method: "POST",
      body: JSON.stringify({
        ...draft,
        scheduled_for: scheduledDate.toISOString(),
      }),
    });
    rememberScheduleTime(els.scheduleTime.value);
    closeScheduleModal();
    clearComposerDraft();
    await loadConversations({ preserveScroll: true });
    if (payload.conversation_id) {
      await openConversation(payload.conversation_id);
    }
    toast(t("schedule.queued"));
  } catch (error) {
    showComposerError(error.message);
    toast(error.message);
  } finally {
    els.sendButton.disabled = false;
  }
}

async function cancelScheduledMessage(scheduledId, button) {
  const id = Number(scheduledId);
  if (!id) return;
  if (button) button.disabled = true;
  try {
    const payload = await api(`/api/messages/schedule/${encodeURIComponent(id)}/cancel`, {
      method: "POST",
      body: "{}",
    });
    toast(t("schedule.cancelled"));
    await loadConversations({
      preserveScroll: true,
      limit: Math.max(80, state.conversations.length || 0),
    });
    const conversationId = Number(payload.conversation_id || state.currentConversationId || 0);
    if (conversationId && state.currentConversationId === conversationId) {
      await refreshCurrentConversationStatus();
    }
  } catch (error) {
    toast(error.message);
    if (button) button.disabled = false;
  }
}

async function sendScheduledMessageNow(scheduledId, button) {
  const id = Number(scheduledId);
  if (!id) return;
  if (button) button.disabled = true;
  try {
    const payload = await api(`/api/messages/schedule/${encodeURIComponent(id)}/send-now`, {
      method: "POST",
      body: "{}",
    });
    await loadConversations({
      preserveScroll: true,
      limit: Math.max(80, state.conversations.length || 0),
    });
    const conversationId = Number(payload.conversation_id || state.currentConversationId || 0);
    if (conversationId && state.currentConversationId === conversationId) {
      await refreshCurrentConversationStatus();
    }
    if (payload.sent) {
      playMessageSound("send");
      toast(t("schedule.sent_now"));
    } else {
      toast(payload.scheduled_message?.failure || t("schedule.send_now_failed"));
    }
  } catch (error) {
    toast(error.message);
    if (button) button.disabled = false;
  }
}

function clearSendPressTimer() {
  if (state.sendPressTimer) {
    clearTimeout(state.sendPressTimer);
    state.sendPressTimer = null;
  }
}

function setSendSchedulingIndicator(active) {
  els.sendButton.classList.toggle("is-scheduling", active);
  els.sendButton.textContent = active ? SCHEDULE_SEND_SYMBOL : SEND_NOW_SYMBOL;
  const label = active ? t("schedule.title") : t("composer.send");
  els.sendButton.title = label;
  els.sendButton.setAttribute("aria-label", label);
}

function startSendPress(event) {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (els.sendButton.disabled) return;
  clearSendPressTimer();
  state.sendHoldTriggered = false;
  setSendSchedulingIndicator(true);
  state.sendPressTimer = window.setTimeout(() => {
    state.sendPressTimer = null;
    state.sendHoldTriggered = true;
    setSendSchedulingIndicator(false);
    openScheduleModal();
  }, SEND_HOLD_MS);
}

function endSendPress() {
  clearSendPressTimer();
  if (!state.sendHoldTriggered) {
    setSendSchedulingIndicator(false);
  }
}

function clearAttachPressTimer() {
  if (state.attachPressTimer) {
    clearTimeout(state.attachPressTimer);
    state.attachPressTimer = null;
  }
}

function setAttachFaxIndicator(active) {
  if (!els.uploadButton) return;
  els.uploadButton.classList.toggle("is-faxing", active);
  els.uploadButton.textContent = active ? "📠" : "📎";
  const label = active ? t("fax.title") : t("composer.upload");
  els.uploadButton.title = active ? t("fax.long_press") : label;
  els.uploadButton.setAttribute("aria-label", label);
}

function startAttachPress(event) {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  clearAttachPressTimer();
  state.attachHoldTriggered = false;
  setAttachFaxIndicator(true);
  state.attachPressTimer = window.setTimeout(() => {
    state.attachPressTimer = null;
    state.attachHoldTriggered = true;
    setAttachFaxIndicator(false);
    openFaxModal();
  }, ATTACH_HOLD_MS);
}

function endAttachPress() {
  clearAttachPressTimer();
  if (!state.attachHoldTriggered) {
    setAttachFaxIndicator(false);
  }
}

async function saveIdentity(card) {
  const id = card.dataset.id;
  const label = card.querySelector(".identity-label").value;
  const color = card.querySelector(".identity-color").value;
  const autoreplyEnabled = card.querySelector(".identity-autoreply-enabled").checked;
  const autoreplyMessage = card.querySelector(".identity-autoreply-message").value;
  const autoreplyCooldownHours = card.querySelector(".identity-autoreply-cooldown-hours").value;
  const voiceForwardingEnabled = card.querySelector(".identity-voice-forwarding-enabled").checked;
  const voiceForwardToNumber = card.querySelector(".identity-voice-forward-to").value;
  const voiceForwardTimeoutSeconds = card.querySelector(".identity-voice-forward-timeout").value;
  const voiceVoicemailEnabled = card.querySelector(".identity-voice-voicemail-enabled").checked;
  const voiceVoicemailGreeting = card.querySelector(".identity-voice-greeting").value;
  const voiceVoicemailGreetingMediaUrl = card.querySelector(".identity-voice-greeting-media-url").value;
  const isDefault = Boolean(card.querySelector(".identity-default-from")?.checked);
  try {
    const payload = await api(`/api/identities/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        label,
        color,
        is_active: true,
        autoreply_enabled: autoreplyEnabled,
        autoreply_message: autoreplyMessage,
        autoreply_cooldown_hours: autoreplyCooldownHours,
        voice_forwarding_enabled: voiceForwardingEnabled,
        voice_forward_to_number: voiceForwardToNumber,
        voice_forward_timeout_seconds: voiceForwardTimeoutSeconds,
        voice_voicemail_enabled: voiceVoicemailEnabled,
        voice_voicemail_greeting: voiceVoicemailGreeting,
        voice_voicemail_greeting_media_url: voiceVoicemailGreetingMediaUrl,
        is_default: isDefault,
      }),
    });
    const index = state.bootstrap.identities.findIndex((item) => item.id === payload.identity.id);
    if (index >= 0) state.bootstrap.identities[index] = payload.identity;
    if (payload.identity.is_default) {
      state.bootstrap.default_identity = payload.identity.phone_number;
      state.bootstrap.identities.forEach((identity) => {
        identity.is_default = identity.id === payload.identity.id;
      });
    }
    applyIdentityToLoadedState(payload.identity);
    renderBootstrap({ forceIdentities: true });
    renderThreadHeader();
    renderMessages(state.messages, "preserve");
    renderConversationsPreservingScroll();
    toast(t("common.saved"));
  } catch (error) {
    toast(error.message);
  }
}

function setIdentityAddFormOpen(open) {
  if (!els.identityAddForm) return;
  els.identityAddForm.classList.toggle("hidden", !open);
  els.addIdentityButton?.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    els.identityAddProvider.value = state.bootstrap?.messaging_provider || "telnyx";
    window.setTimeout(() => els.identityAddPhone?.focus(), 0);
  } else {
    els.identityAddForm.reset();
  }
}

async function createIdentityFromControls({ phone, label, provider, controls, onSuccess }) {
  controls.forEach((control) => {
    control.disabled = true;
  });
  try {
    await api("/api/identities", {
      method: "POST",
      body: JSON.stringify({
        phone_number: phone.value,
        label: label.value,
        provider: provider.value,
      }),
    });
    state.bootstrap = await api("/api/bootstrap");
    applyRuntimeSettings();
    onSuccess?.();
    renderBootstrap({ forceIdentities: true });
    toast(t("identities.added"));
  } catch (error) {
    toast(error.message);
  } finally {
    controls.forEach((control) => {
      control.disabled = false;
    });
  }
}

async function addIdentity(event) {
  event.preventDefault();
  return createIdentityFromControls({
    phone: els.identityAddPhone,
    label: els.identityAddLabel,
    provider: els.identityAddProvider,
    controls: [...els.identityAddForm.querySelectorAll("input, select, button")],
    onSuccess: () => setIdentityAddFormOpen(false),
  });
}

async function addIdentityFromSettings(button) {
  const section = button.closest("#settings-numbers");
  const phone = section.querySelector(".settings-identity-phone");
  const label = section.querySelector(".settings-identity-label");
  const provider = section.querySelector(".settings-identity-provider");
  await createIdentityFromControls({
    phone,
    label,
    provider,
    controls: [...section.querySelectorAll("input, select, button")],
    onSuccess: () => {
      phone.value = "";
      label.value = "";
    },
  });
}

async function searchContacts() {
  const q = encodeURIComponent(els.contactSearch.value || "");
  try {
    const payload = await api(`/api/contacts?q=${q}`);
    els.contactResults.innerHTML = payload.contacts
      .map(
        (contact) => `
          <article class="contact-card">
            <strong>${escapeHtml(contact.display_name)}</strong>
            <div class="contact-phone">${escapeHtml(contact.phone_display)} ${escapeHtml(contact.label || "")}</div>
            <button
              class="small-button"
              data-contact-phone="${escapeHtml(contact.phone_number)}"
              data-contact-name="${escapeHtml(contact.display_name)}"
            >${escapeHtml(t("contacts.add"))}</button>
          </article>`,
      )
      .join("");
  } catch (error) {
    toast(error.message);
  }
}

async function saveCurrentContactName() {
  const participant = currentContactNameParticipant();
  const form = isContactNameModalOpen() ? els.contactNameModalForm : els.contactNameForm;
  const input = isContactNameModalOpen() ? els.contactNameModalInput : els.contactNameInput;
  const displayName = input.value.trim();
  if (!participant) return;
  if (!displayName) {
    toast(t("contact.enter_name"));
    return;
  }
  const controls = form.querySelectorAll("input, button");
  controls.forEach((control) => {
    control.disabled = true;
  });
  try {
    const payload = await api("/api/contacts/name", {
      method: "POST",
      body: JSON.stringify({
        conversation_id: state.currentConversationId,
        phone_number: participant.phone_number,
        display_name: displayName,
      }),
    });
    if (payload.conversation) {
      mergeConversationIntoLoadedState(payload.conversation);
    }
    const draftParticipant = state.groupMemberDraft.find(
      (item) => item.phone_number === participant.phone_number,
    );
    if (draftParticipant) {
      const refreshedParticipant = (payload.conversation?.participants || []).find(
        (item) => item.role === "participant" && item.phone_number === participant.phone_number,
      );
      Object.assign(draftParticipant, refreshedParticipant || {}, { display: displayName });
    }
    state.messages = state.messages.map((message) =>
      message.from_number === participant.phone_number ? { ...message, from_display: displayName } : message,
    );
    setContactNameEditor(false);
    state.bootstrap = await api("/api/bootstrap");
    applyRuntimeSettings();
    renderBootstrap();
    renderConversationsPreservingScroll();
    renderThreadHeader();
    renderMessages(state.messages, "preserve");
    searchContacts();
    toast(payload.synced ? t("contact.saved_synced") : t("contact.saved_local"));
  } catch (error) {
    toast(error.message);
  } finally {
    controls.forEach((control) => {
      control.disabled = false;
    });
  }
}

async function saveCurrentGroupName(title = els.groupNameInput.value.trim()) {
  const conversationId = Number(state.currentConversationId);
  if (!conversationId || state.currentConversation?.kind !== "group") return;
  const groupName = String(title || "").trim();
  if (!groupName && !state.currentConversation.custom_title) {
    toast(t("group.enter_name"));
    return;
  }
  const controls = els.groupNameForm.querySelectorAll("input, button");
  controls.forEach((control) => {
    control.disabled = true;
  });
  try {
    const payload = await api(`/api/conversations/${conversationId}/title`, {
      method: "POST",
      body: JSON.stringify({ title: groupName }),
    });
    if (payload.conversation) {
      mergeConversationIntoLoadedState(payload.conversation);
      cacheCurrentThread();
    }
    setGroupNameEditor(false);
    renderConversationsPreservingScroll();
    renderThreadHeader();
    toast(groupName ? t("group.saved") : t("group.cleared"));
  } catch (error) {
    toast(error.message);
  } finally {
    controls.forEach((control) => {
      control.disabled = false;
    });
  }
}

function bindEvents() {
  document.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
  document.addEventListener("keydown", unlockAudio, { once: true });
  document.addEventListener("keydown", handleMessageSelectAllKeydown, true);
  document.addEventListener("selectionchange", handleDocumentSelectionChange);
  bindColumnResizers();
  els.mobileBackButton.addEventListener("click", () => {
    closeMobileThread();
  });
  els.themeToggle.addEventListener("click", () => {
    const nextMode = currentThemeMode() === "dark" ? "light" : "dark";
    applyTheme(currentThemeFamily(), { mode: nextMode });
    if (isLimitedUser()) {
      api("/api/preferences", {
        method: "POST",
        body: JSON.stringify({ theme_family: currentThemeFamily(), theme_mode: nextMode }),
      })
        .then((preferences) => {
          state.bootstrap.preferences = preferences;
          state.bootstrap.mark_read_on_open = preferences.mark_read_on_open !== false;
        })
        .catch((error) => toast(error.message));
    }
  });
  els.settingsButton.addEventListener("click", () => {
    if (confirmDiscardIdentityChanges()) openSettings();
  });
  els.settingsClose.addEventListener("click", closeSettings);
  els.settingsCancel.addEventListener("click", closeSettings);
  els.settingsModal.addEventListener("click", (event) => {
    if (event.target === els.settingsModal) closeSettings();
  });
  els.settingsSetupButton?.addEventListener("click", () => {
    closeSettings();
    openSetupWizard({ automatic: false, restoreFocus: els.settingsButton }).catch((error) => toast(error.message));
  });
  els.setupWizardClose?.addEventListener("click", () => {
    requestSetupWizardClose().catch((error) => toast(error.message));
  });
  els.setupWizardSkip?.addEventListener("click", () => {
    dismissSetupWizard().catch((error) => toast(error.message));
  });
  els.setupWizardBack?.addEventListener("click", retreatSetupWizard);
  els.setupWizardNext?.addEventListener("click", () => {
    advanceSetupWizard().catch((error) => showSetupWizardError(error.message));
  });
  els.setupWizardContent?.addEventListener("input", handleSetupWizardContentInput);
  els.setupWizardContent?.addEventListener("change", handleSetupWizardContentChange);
  els.setupWizardContent?.addEventListener("click", handleSetupWizardContentClick);
  els.settingsNav.addEventListener("click", (event) => {
    const button = event.target.closest("[data-settings-anchor]");
    if (!button) return;
    els.settingsNav.querySelectorAll(".settings-nav-button").forEach((item) => item.classList.toggle("active", item === button));
    document.getElementById(button.dataset.settingsAnchor)?.scrollIntoView({ block: "start", behavior: "smooth" });
  });
	  els.securitySettings.addEventListener("click", (event) => {
	    const accountButton = event.target.closest("[data-account-action]");
	    if (accountButton) {
	      handleAccountAction(accountButton.dataset.accountAction).catch((error) => toast(error.message));
	      return;
	    }
	    const copyButton = event.target.closest("[data-copy-two-factor]");
	    if (copyButton) {
      copyTwoFactorValue(copyButton.dataset.copyTwoFactor || "");
      return;
    }
    const actionButton = event.target.closest("[data-two-factor-action]");
    if (actionButton) {
      handleTwoFactorAction(actionButton.dataset.twoFactorAction).catch((error) => toast(error.message));
    }
  });
  els.settingsSections.addEventListener("change", (event) => {
    const voiceGreetingFile = event.target.closest(".setting-voice-greeting-file");
    if (voiceGreetingFile) uploadVoiceGreetingFile(voiceGreetingFile);
  });
  els.settingsSections.addEventListener("click", (event) => {
    if (event.target.closest("[data-native-notification-settings]")) {
      window.SwitchboardAndroid?.showNotificationSettings?.();
      return;
    }
    const userButton = event.target.closest("[data-limited-user-action]");
    if (userButton) {
      handleLimitedUserAction(userButton);
      return;
    }
    const addButton = event.target.closest(".settings-add-identity");
    if (addButton) addIdentityFromSettings(addButton);
  });
  els.settingsSections.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !event.target.closest("#settings-numbers")) return;
    event.preventDefault();
    const addButton = els.settingsSections.querySelector(".settings-add-identity");
    if (addButton && !addButton.disabled) addIdentityFromSettings(addButton);
  });
  els.settingsForm.addEventListener("submit", saveSettings);
  els.databaseDownloadButton.addEventListener("click", downloadDatabase);
  els.logoutButton.addEventListener("click", signOut);
  els.statsButton.addEventListener("click", openStats);
  els.statsClose.addEventListener("click", closeStats);
  els.statsPeriod.addEventListener("change", () => {
    loadStats();
  });
  els.statsModal.addEventListener("click", (event) => {
    if (event.target === els.statsModal) closeStats();
  });
  els.statStrip.addEventListener("click", (event) => {
    if (event.target.closest(".stat")) openStats();
  });
  els.selectionCancelButton.addEventListener("click", clearConversationSelection);
  els.bulkReadButton.addEventListener("click", () => bulkConversationAction("read"));
  els.bulkUnreadButton.addEventListener("click", () => bulkConversationAction("unread"));
  els.bulkHideButton.addEventListener("click", () => bulkConversationAction("hide"));
  els.conversationList.addEventListener("pointerdown", noteConversationListPointerDown, { capture: true });
  els.conversationList.addEventListener("click", (event) => {
    if (Date.now() < state.suppressConversationClickUntil) {
      event.preventDefault();
      return;
    }
    const button = event.target.closest(".conversation-item");
    if (!button) return;
    if (button.dataset.draftKey) {
      openLocalDraft(button.dataset.draftKey);
      return;
    }
    if (event.target.closest(".conversation-selector") || state.selectedConversationIds.size) {
      event.preventDefault();
      toggleConversationSelection(button.dataset.id);
      return;
    }
    const conversation = state.conversations.find((item) => Number(item.id) === Number(button.dataset.id));
    const searchMatch = state.conversationCategory !== "drafts" && conversation?.search_match?.type === "message" ? conversation.search_match : null;
    openConversation(button.dataset.id, {
      targetMessageId: searchMatch?.message_id,
      searchTerms: searchMatch?.terms || [],
      focusConversation: true,
    })
      .catch((error) => {
        if (error?.name !== "AbortError") toast(error.message);
      });
  });
  els.conversationList.addEventListener("pointerdown", beginConversationGesture);
  els.conversationList.addEventListener("pointermove", moveConversationGesture);
  els.conversationList.addEventListener("pointerup", endConversationGesture);
  els.conversationList.addEventListener("pointercancel", (event) => {
    clearConversationPressTimer();
    resetConversationSwipe(event);
  });
  els.conversationList.addEventListener("touchstart", beginPullRefresh, { passive: true });
  els.conversationList.addEventListener("touchmove", movePullRefresh, { passive: false });
  els.conversationList.addEventListener("touchend", endPullRefresh);
  els.conversationList.addEventListener("touchcancel", endPullRefresh);
  els.conversationSearch.addEventListener("input", () => {
    scheduleConversationSearchLoad();
  });
  els.conversationSearch.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (clearConversationSearch()) {
      event.preventDefault();
      event.stopPropagation();
    }
  });
  els.conversationSearchClear.addEventListener("click", () => {
    clearConversationSearch({ focus: true });
  });
  els.categoryTabs.forEach((tab) => {
    tab.addEventListener("click", async () => {
      clearConversationSelection();
      saveComposerDraftForCurrentRecipients();
      state.conversationCategory = tab.dataset.category;
      localStorage.setItem("conversationCategory", state.conversationCategory);
      renderCategoryTabs();
      await loadConversations({ append: false });
      if (!isDesktopLayout()) {
        setMobileThreadOpen(false);
        return;
      }
      const first = visibleConversationRows()[0];
      if (first?.local_draft_key) {
        openLocalDraft(first.local_draft_key);
      } else if (first) {
        await openConversation(first.id);
      } else {
        startNewConversation();
      }
    });
  });
  els.conversationList.addEventListener("scroll", () => {
    syncNativePullRefreshEnabled();
    const remaining =
      els.conversationList.scrollHeight - els.conversationList.scrollTop - els.conversationList.clientHeight;
    if (remaining < 600) {
      loadConversations({ append: true }).catch((error) => toast(error.message));
    }
  });
  els.newConversationButton.addEventListener("click", startNewConversation);
  els.mobilePanelButton?.addEventListener("click", toggleDetailsPanel);
  els.threadTitle.addEventListener("click", (event) => {
    if (event.target.closest("[data-group-members-open]")) {
      openGroupMembersModal();
      return;
    }
    const button = event.target.closest("[data-participant-phone]");
    if (button) {
      const participant = participantByPhone(button.dataset.participantPhone);
      if (participant) openContactRename(participant);
      return;
    }
    openContactRename();
  });
  els.threadTitle.addEventListener("keydown", (event) => {
    if (!["Enter", " "].includes(event.key)) return;
    if (!currentDirectParticipant()) return;
    event.preventDefault();
    openContactRename();
  });
  els.participantLine.addEventListener("click", (event) => {
    if (event.target.closest("[data-group-members-open]")) {
      openGroupMembersModal();
      return;
    }
    const button = event.target.closest("[data-participant-phone]");
    if (!button) return;
    const participant = participantByPhone(button.dataset.participantPhone);
    if (participant) openContactRename(participant);
  });
  els.branchReferenceLink?.addEventListener("click", (event) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const conversationId = Number(event.currentTarget.dataset.conversationId);
    if (!Number.isInteger(conversationId) || conversationId <= 0) return;
    event.preventDefault();
    openConversation(conversationId).catch((error) => toast(error.message));
  });
  els.contactNameToggle.addEventListener("click", () => openContactRename());
  els.contactNameCancel.addEventListener("click", () => setContactNameEditor(false));
  els.contactNameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveCurrentContactName();
  });
  els.groupNameToggle.addEventListener("click", () => setGroupNameEditor(true));
  els.groupNameCancel.addEventListener("click", () => setGroupNameEditor(false));
  els.groupNameClear.addEventListener("click", () => saveCurrentGroupName(""));
  els.groupNameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveCurrentGroupName();
  });
  els.contactNameModalClose?.addEventListener("click", () => closeContactNameModal({ restoreFocus: true }));
  els.contactNameModalCancel?.addEventListener("click", () => closeContactNameModal({ restoreFocus: true }));
  els.contactNameModal?.addEventListener("click", (event) => {
    if (event.target === els.contactNameModal) closeContactNameModal({ restoreFocus: true });
  });
  els.groupMembersClose?.addEventListener("click", () => closeGroupMembersModal({ restoreFocus: true }));
  els.groupMembersDone?.addEventListener("click", () => closeGroupMembersModal({ restoreFocus: true }));
  els.groupMembersCreate?.addEventListener("click", createGroupMembershipBranch);
  els.groupMembersModal?.addEventListener("click", (event) => {
    if (event.target === els.groupMembersModal) closeGroupMembersModal({ restoreFocus: true });
  });
  els.groupMembersList?.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-group-member]");
    if (removeButton) {
      removeGroupMember(removeButton.dataset.removeGroupMember);
      return;
    }
    const renameButton = event.target.closest("[data-rename-group-member]");
    if (renameButton) openGroupMemberContactRename(renameButton.dataset.renameGroupMember);
  });
  els.groupMembersList?.addEventListener("change", (event) => {
    const colorInput = event.target.closest("[data-group-member-color]");
    if (colorInput) saveGroupMemberColor(colorInput.dataset.groupMemberColor, colorInput.value);
  });
  els.groupMemberAddForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (state.groupMemberSuggestions.length && state.groupMemberSuggestionIndex >= 0) {
      chooseGroupMemberSuggestion();
      return;
    }
    addGroupMember(els.groupMemberInput.value);
  });
  let groupMemberTimer;
  els.groupMemberInput?.addEventListener("input", () => {
    clearTimeout(groupMemberTimer);
    clearGroupMemberSuggestions();
    groupMemberTimer = setTimeout(searchGroupMemberSuggestions, 160);
  });
  els.groupMemberInput?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && state.groupMemberSuggestions.length) {
      event.preventDefault();
      moveGroupMemberSuggestion(1);
      return;
    }
    if (event.key === "ArrowUp" && state.groupMemberSuggestions.length) {
      event.preventDefault();
      moveGroupMemberSuggestion(-1);
      return;
    }
    if (event.key === "Escape" && state.groupMemberSuggestions.length) {
      event.preventDefault();
      clearGroupMemberSuggestions();
    }
  });
  els.groupMemberSuggestions?.addEventListener("pointerdown", (event) => {
    const button = event.target.closest("[data-group-member-suggestion-index]");
    if (!button) return;
    event.preventDefault();
    chooseGroupMemberSuggestion(Number(button.dataset.groupMemberSuggestionIndex));
  });
  els.contactNameModalForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    saveCurrentContactName();
  });
  let recipientTimer;
  els.recipientInput.addEventListener("input", () => {
    clearTimeout(recipientTimer);
    recipientTimer = setTimeout(searchRecipientSuggestions, 160);
  });
  els.recipientInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && state.recipientSuggestions.length) {
      event.preventDefault();
      moveRecipientSuggestion(1);
      return;
    }
    if (event.key === "ArrowUp" && state.recipientSuggestions.length) {
      event.preventDefault();
      moveRecipientSuggestion(-1);
      return;
    }
    if (event.key === "Escape" && state.recipientSuggestions.length) {
      event.preventDefault();
      clearRecipientSuggestions();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (!chooseRecipientSuggestion()) {
        addRecipient(els.recipientInput.value);
      }
      return;
    }
    if (event.key === ",") {
      event.preventDefault();
      addRecipient(els.recipientInput.value);
    }
  });
  els.recipientSuggestions.addEventListener("pointerover", (event) => {
    const button = event.target.closest("[data-suggestion-index]");
    if (!button) return;
    const index = Number(button.dataset.suggestionIndex);
    if (index === state.recipientSuggestionIndex) return;
    state.recipientSuggestionIndex = index;
    renderRecipientSuggestions();
  });
  els.recipientSuggestions.addEventListener("pointerdown", (event) => {
    const button = event.target.closest("[data-suggestion-index]");
    if (!button) return;
    event.preventDefault();
    chooseRecipientSuggestion(Number(button.dataset.suggestionIndex));
    els.recipientInput.focus();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("#recipientBar")) {
      clearRecipientSuggestions();
    }
  });
  els.recipientChips.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-recipient]");
    if (!button) return;
    removeRecipient(button.dataset.removeRecipient);
  });
  els.sendButton.addEventListener("pointerdown", startSendPress);
  els.sendButton.addEventListener("pointerup", endSendPress);
  els.sendButton.addEventListener("pointerleave", endSendPress);
  els.sendButton.addEventListener("pointercancel", endSendPress);
  els.sendButton.addEventListener("contextmenu", (event) => event.preventDefault());
  els.sendButton.addEventListener("click", (event) => {
    if (state.sendHoldTriggered) {
      event.preventDefault();
      state.sendHoldTriggered = false;
      return;
    }
    sendCurrentMessage();
  });
  els.scheduleForm.addEventListener("submit", scheduleCurrentMessage);
  els.scheduleClose.addEventListener("click", closeScheduleModal);
  els.scheduleCancel.addEventListener("click", closeScheduleModal);
  els.scheduleModal.addEventListener("click", (event) => {
    if (event.target === els.scheduleModal) closeScheduleModal();
  });
  els.faxForm?.addEventListener("submit", sendCurrentFax);
  els.faxClose?.addEventListener("click", closeFaxModal);
  els.faxCancel?.addEventListener("click", closeFaxModal);
  els.faxModal?.addEventListener("click", (event) => {
    if (event.target === els.faxModal) closeFaxModal();
  });
  els.dealtButton.addEventListener("click", toggleCurrentConversationRead);
  els.archiveButton.addEventListener("click", () => {
    const archived = !Boolean(state.currentConversation?.is_archived);
    setCurrentConversationArchived(archived);
  });
  els.messageText.addEventListener("keydown", (event) => {
    beginComposerKeyScrollGuard(event);
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    if (!enterToSendEnabled()) return;
    event.preventDefault();
    if (els.sendButton.disabled) return;
    sendCurrentMessage();
  });
  els.messageText.addEventListener("beforeinput", beginComposerInputScrollGuard);
  els.messageText.addEventListener("keyup", endComposerInputScrollGuard);
  els.messageText.addEventListener("input", handleComposerTextInput);
  els.messageText.addEventListener("focus", keepComposerInputVisible);
  els.messageText.addEventListener("touchstart", beginComposerTextTouch, { passive: true });
  els.messageText.addEventListener("touchmove", containComposerTextTouch, { passive: false });
  els.composer.addEventListener("focusin", handleComposerFocusIn);
  els.composer.addEventListener("focusout", handleComposerFocusOut);
  els.mediaUrls.addEventListener("input", () => {
    renderSharedDraft();
    keepComposerInputVisible();
    showComposerError("");
    saveAndRenderComposerDraftIfComposerBlurred();
  });
  els.mediaUrls.addEventListener("focus", keepComposerInputVisible);
  els.sharedDraftUse?.addEventListener("click", useSharedDraft);
  els.sharedDraftDiscard?.addEventListener("click", discardSharedDraft);
  els.fromNumber.addEventListener("change", () => selectFromNumber(els.fromNumber.value));
  els.recipientFromNumber?.addEventListener("change", () => selectFromNumber(els.recipientFromNumber.value));
  els.uploadButton?.addEventListener("pointerdown", startAttachPress);
  els.uploadButton?.addEventListener("pointerup", endAttachPress);
  els.uploadButton?.addEventListener("pointerleave", endAttachPress);
  els.uploadButton?.addEventListener("pointercancel", endAttachPress);
  els.uploadButton?.addEventListener("contextmenu", (event) => event.preventDefault());
  els.uploadButton?.addEventListener("click", (event) => {
    if (!state.attachHoldTriggered) return;
    event.preventDefault();
    event.stopPropagation();
    state.attachHoldTriggered = false;
  });
  els.mediaFiles.addEventListener("change", () => uploadSelectedMedia(els.mediaFiles.files));
  els.faxFile?.addEventListener("change", () => setFaxFile(els.faxFile.files?.[0] || null));
  els.uploadList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-upload]");
    if (!button) return;
    state.uploadedMedia.splice(Number(button.dataset.removeUpload), 1);
    renderUploadedMedia();
    saveAndRenderComposerDraftIfComposerBlurred();
  });
  els.messages.addEventListener("wheel", markMessageUserScrollIntent, { passive: true });
  els.messages.addEventListener("touchstart", markMessageUserScrollIntent, { passive: true });
  els.messages.addEventListener("pointerdown", handleMessageSelectionPointerDown, { capture: true });
  els.messages.addEventListener("contextmenu", handleMessageSelectionContextMenu);
  els.messages.addEventListener("pointerdown", markMessageUserScrollIntent, { passive: true });
  els.messages.addEventListener("scroll", handleMessagesScroll, { passive: true });
  document.addEventListener("keydown", markMessageKeyboardScrollIntent, true);
  els.messages.addEventListener("pointerdown", beginMessageReactionPress);
  els.messages.addEventListener("pointermove", moveMessageReactionPress);
  els.messages.addEventListener("pointerup", endMessageReactionPress);
  els.messages.addEventListener("pointerleave", endMessageReactionPress);
  els.messages.addEventListener("pointercancel", endMessageReactionPress);
  els.messages.addEventListener("pause", renderPendingPassiveMessages, true);
  els.messages.addEventListener("ended", renderPendingPassiveMessages, true);
  els.messages.addEventListener("click", (event) => {
    const editHistoryButton = event.target.closest("[data-message-edit-history-id]");
    if (editHistoryButton) {
      event.preventDefault();
      openMessageEditHistory(editHistoryButton.dataset.messageEditHistoryId);
      return;
    }
    const reactionButton = event.target.closest(".message-reaction");
    if (reactionButton) {
      event.preventDefault();
      toast(reactionButton.dataset.reactionDetail || reactionButton.getAttribute("aria-label") || "");
      return;
    }
    if (event.target.closest("#loadOlderButton")) {
      loadOlderMessages().catch((error) => toast(error.message));
      return;
    }
    const cancelScheduledButton = event.target.closest("[data-cancel-scheduled-id]");
    if (cancelScheduledButton) {
      event.preventDefault();
      cancelScheduledMessage(cancelScheduledButton.dataset.cancelScheduledId, cancelScheduledButton).catch((error) => toast(error.message));
      return;
    }
    const sendScheduledButton = event.target.closest("[data-send-scheduled-id]");
    if (sendScheduledButton) {
      event.preventDefault();
      sendScheduledMessageNow(sendScheduledButton.dataset.sendScheduledId, sendScheduledButton).catch((error) => toast(error.message));
      return;
    }
    const retryMessageButton = event.target.closest("[data-retry-message-id]");
    if (retryMessageButton) {
      event.preventDefault();
      retryFailedMessage(retryMessageButton.dataset.retryMessageId, retryMessageButton).catch((error) => toast(error.message));
      return;
    }
    const imageLink = event.target.closest("[data-lightbox-src]");
    if (imageLink) {
      event.preventDefault();
      openLightbox(imageLink.dataset.lightboxSrc);
      return;
    }
    if (state.reactionLongPressTriggered) {
      event.preventDefault();
      state.reactionLongPressTriggered = false;
      return;
    }
    const reactionTarget = reactionTargetFromEvent(event);
    if (reactionTarget) {
      event.preventDefault();
      if (reactionMenuIsOpen()) {
        closeReactionMenu();
        return;
      }
      openReactionMenu(reactionTarget.row, reactionTarget.message);
    }
  });
  els.messageEditHistoryClose?.addEventListener("click", () => closeMessageEditHistory({ restoreFocus: true }));
  els.messageEditHistoryDone?.addEventListener("click", () => closeMessageEditHistory({ restoreFocus: true }));
  els.messageEditHistoryModal?.addEventListener("click", (event) => {
    if (event.target === els.messageEditHistoryModal) closeMessageEditHistory({ restoreFocus: true });
  });
  els.reactionMenu?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-reaction-action]");
    if (!button) return;
    event.preventDefault();
    sendReaction(button.dataset.reactionAction).catch((error) => {
      toast(error.message || t("message.react_failed"));
    });
  });
  document.addEventListener("pointerdown", (event) => {
    if (!reactionMenuIsOpen()) return;
    if (event.target.closest("#reactionMenu")) return;
    if (event.target.closest(".message-row[data-message-id]")) return;
    closeReactionMenu();
  });
  document.addEventListener("click", (event) => {
    if (!reactionMenuIsOpen()) return;
    if (event.target.closest("#reactionMenu")) return;
    if (event.target.closest(".message-row[data-message-id]")) return;
    closeReactionMenu();
  });
  els.lightbox.addEventListener("click", (event) => {
    if (event.target === els.lightbox) closeLightbox();
  });
  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  els.lightboxNext.addEventListener("click", () => stepLightbox(1));
  document.addEventListener("keydown", handleGlobalKeydown);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearStatusPoll();
      clearAutoRefresh();
    } else {
      scheduleStatusPoll();
      scheduleAutoRefresh();
      refreshForegroundData({ force: true }).catch((error) => toast(error.message));
    }
  });
  window.addEventListener("focus", () => {
    refreshForegroundData({ force: true }).catch((error) => toast(error.message));
  });
  window.addEventListener("pageshow", () => {
    refreshForegroundData({ force: true }).catch((error) => toast(error.message));
  });
  window.addEventListener("scroll", clampDocumentScroll, { passive: true });
  window.addEventListener("beforeunload", (event) => {
    if (!hasDirtyIdentityChanges()) return;
    event.preventDefault();
    event.returnValue = "";
  });
  window.addEventListener("popstate", handleNavigationPop);
  window.addEventListener("resize", scheduleVisualViewportMetricsSync);
  window.addEventListener("orientationchange", scheduleVisualViewportMetricsSync);
  window.visualViewport?.addEventListener("resize", scheduleVisualViewportMetricsSync);
  window.visualViewport?.addEventListener("scroll", scheduleVisualViewportMetricsSync);
  els.toggleDetailsButton.addEventListener("click", toggleDetailsPanel);
  els.mobileDetailCloseButton?.addEventListener("click", () => {
    setDetailsOverlayOpen(false, { restoreFocus: true });
  });
  els.detailRail.addEventListener("click", (event) => {
    const tab = event.target.closest(".tab");
    if (tab) {
      if (tab.dataset.tab !== "identities" && !confirmDiscardIdentityChanges()) return;
      document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item === tab));
      document.querySelector("#identitiesPanel").classList.toggle("active", tab.dataset.tab === "identities");
      document.querySelector("#contactsPanel").classList.toggle("active", tab.dataset.tab === "contacts");
    }
    const save = event.target.closest(".save-identity");
    if (save) saveIdentity(save.closest(".identity-card"));
    const contactButton = event.target.closest("[data-contact-phone]");
    if (contactButton) {
      if (state.currentConversation) {
        startNewConversation();
      }
      addRecipient(contactButton.dataset.contactPhone, contactButton.dataset.contactName || "");
      closeDetailsOverlay();
    }
  });
  els.addIdentityButton?.addEventListener("click", () => {
    if (!confirmDiscardIdentityChanges()) return;
    setIdentityAddFormOpen(els.identityAddForm.classList.contains("hidden"));
  });
  els.identityAddCancel?.addEventListener("click", () => setIdentityAddFormOpen(false));
  els.identityAddForm?.addEventListener("submit", addIdentity);
  els.detailRail.addEventListener("input", (event) => {
    const identityField = event.target.closest(".identity-card input, .identity-card textarea");
    if (identityField) updateIdentityDirtyState(identityField);
    const colorInput = event.target.closest(".identity-color");
    if (!colorInput) return;
    const swatch = colorInput.closest(".color-swatch");
    if (swatch) swatch.style.background = colorInput.value;
  });
  els.detailRail.addEventListener("change", (event) => {
    const identityField = event.target.closest(".identity-card input, .identity-card textarea");
    if (identityField) {
      if (identityField.matches(".identity-default-from")) {
        updateIdentityDirtyStates();
      } else {
        updateIdentityDirtyState(identityField);
      }
    }
    const voiceGreetingFile = event.target.closest(".identity-voice-greeting-file");
    if (voiceGreetingFile) uploadVoiceGreetingFile(voiceGreetingFile);
  });
  els.syncContactsButton.addEventListener("click", async () => {
    if (!confirmDiscardIdentityChanges()) return;
    els.syncContactsButton.disabled = true;
    try {
      const payload = await api("/api/contacts/sync", { method: "POST", body: "{}" });
      toast(t("contacts.synced", { count: payload.synced.contacts }));
      state.bootstrap = await api("/api/bootstrap");
      applyRuntimeSettings();
      renderBootstrap();
      searchContacts();
    } catch (error) {
      toast(error.message);
    } finally {
      els.syncContactsButton.disabled = false;
    }
  });
  els.syncPhoneContactsButton?.addEventListener("click", syncPhoneContactsFromDevice);
  let contactTimer;
  els.contactSearch.addEventListener("input", () => {
    clearTimeout(contactTimer);
    contactTimer = setTimeout(searchContacts, 180);
  });
}

async function init() {
  initializeTheme();
  loadColumnWidths();
  const initialConversationId = initialConversationIdFromLocation();
  replaceNavigationState("list");
  bindEvents();
  updateNativePhoneContactsAvailability();
  syncVisualViewportMetrics();
  updateComposerOffset();
  updateMessageCounter();
  updateConversationSearchClear();
  const savedCategory = localStorage.getItem("conversationCategory");
  state.conversationCategory = ["inbox", "unread", "hidden", "drafts"].includes(savedCategory) ? savedCategory : "inbox";
  const [bootstrap] = await Promise.all([api("/api/bootstrap"), loadConversations()]);
  state.bootstrap = bootstrap;
  applyRuntimeSettings();
  const savedDetailsState = localStorage.getItem("detailsCollapsedDefaultHidden");
  const detailsDefault = state.bootstrap.details_collapsed_default ?? true;
  setDetailsCollapsed(savedDetailsState === null ? Boolean(detailsDefault) : savedDetailsState === "1");
  renderBootstrap();
  renderConversations();
  const setupOpened = await maybeAutoOpenSetupWizard();
  if (!setupOpened) {
    if (initialConversationId) {
      await openConversation(initialConversationId, { updateHistory: false });
      clearInitialConversationUrl(initialConversationId);
    } else if (isDesktopLayout() && state.conversations[0]) {
      await openConversation(state.conversations[0].id);
    } else if (!state.conversations[0]) {
      startNewConversation();
    } else {
      setMobileThreadOpen(false);
    }
  }
  pollForChanges().catch((error) => toast(error.message));
  searchContacts();
}

init().catch((error) => toast(error.message));
