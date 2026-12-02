'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Download,
  FileCode2,
  Lock,
  Maximize2,
  MessageCircle,
  Mic,
  Minimize2,
  Paperclip,
  Phone,
  PhoneOff,
  Reply,
  Search,
  Send,
  Shield,
  Smile,
  Square,
  Trash2,
  Unlock,
  User,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  adminUpdateChatSettings,
  deleteDirectChatMessage,
  deleteGroupChatMessage,
  getDirectRoomId,
  sendDirectChatMessage,
  sendGroupChatMessage,
  subscribeChatSettings,
  subscribeDirectChatMessages,
  subscribeGroupChatMessages,
  subscribeLeaderboardUsers,
  toggleChatMessageReaction,
} from '../lib/firebaseService';
import {
  DEFAULT_CHAT_SETTINGS,
  canModerateChatMessage,
  evaluateChatSendAccess,
  hasUserPermission,
} from '../lib/adminPermissions';

const QUICK_REACTIONS = ['❤️', '👍', '😂', '😮', '🔥', '👏'];

const EMOJI_LIST = [
  '😀', '😂', '😍', '🥳', '😎', '🤔', '🔥', '🚀', '💻', '🎉',
  '👍', '👏', '❤️', '💯', '✨', '⚡', '🏆', '🎓', '🐛', '✅',
  '❌', '🙏', '🤝', '💡', '🎧', '📞', '📚', '🌟', '💎', '🤖',
];

function formatFileSize(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readChatAttachment(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('NO_FILE'));
    const isImage = Boolean(file.type?.startsWith('image/'));

    if (isImage) {
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        if (rawUrl.length <= 420000) {
          resolve({
            attachmentKind: 'image',
            fileName: file.name || 'image.png',
            fileDataUrl: rawUrl,
            fileMime: file.type || 'image/png',
            fileSize: file.size || rawUrl.length,
          });
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxDim = 960;
          let w = img.width;
          let h = img.height;
          if (w > h && w > maxDim) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else if (h >= w && h > maxDim) {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, w);
          canvas.height = Math.max(1, h);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.78);
          resolve({
            attachmentKind: 'image',
            fileName: file.name || 'image.jpg',
            fileDataUrl: compressed,
            fileMime: 'image/jpeg',
            fileSize: compressed.length,
          });
        };
        img.onerror = () => reject(new Error('IMAGE_LOAD_ERROR'));
        img.src = rawUrl;
      };
      reader.onerror = () => reject(new Error('FILE_READ_ERROR'));
      reader.readAsDataURL(file);
      return;
    }

    if (file.size > 440000) {
      return reject(new Error('FILE_TOO_LARGE'));
    }

    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        attachmentKind: 'file',
        fileName: file.name || 'attachment',
        fileDataUrl: String(reader.result || ''),
        fileMime: file.type || 'application/octet-stream',
        fileSize: file.size || 0,
      });
    };
    reader.onerror = () => reject(new Error('FILE_READ_ERROR'));
    reader.readAsDataURL(file);
  });
}

export default function CommunityChatModal({
  open,
  onClose,
  currentUser,
  initialPeerUser = null,
  onOpenAuth,
  isEn = false,
}) {
  const [channelType, setChannelType] = useState('group'); // 'group' | 'dm'
  const [mobilePane, setMobilePane] = useState('chat'); // 'list' | 'chat'
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [usersList, setUsersList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedPeer, setSelectedPeer] = useState(initialPeerUser);
  const [messages, setMessages] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatSettings, setChatSettings] = useState(DEFAULT_CHAT_SETTINGS);
  const [replyToMsg, setReplyToMsg] = useState(null);
  const [reactPickerMsgId, setReactPickerMsgId] = useState('');
  const [deleteMenuMsgId, setDeleteMenuMsgId] = useState('');
  const [highlightedMsgId, setHighlightedMsgId] = useState('');

  // Voice Recording State
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [actionError, setActionError] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordTimerRef = useRef(null);
  const fileInputRef = useRef(null);
  const msgRefs = useRef({});
  const textInputRef = useRef(null);

  // Embedded Jitsi Meet Call inside Chat
  const [jitsiOpen, setJitsiOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (initialPeerUser) {
      setSelectedPeer(initialPeerUser);
      setChannelType('dm');
      setMobilePane('chat');
    }
  }, [initialPeerUser]);

  useEffect(() => {
    if (!open) return;
    setActionError('');
    const unsubUsers = subscribeLeaderboardUsers(setUsersList);
    const unsubSettings = subscribeChatSettings(setChatSettings);
    return () => {
      unsubUsers?.();
      unsubSettings?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const activeRoomId = useMemo(() => {
    if (channelType === 'group') return 'global';
    if (currentUser?.uid && selectedPeer?.uid) {
      return getDirectRoomId(currentUser.uid, selectedPeer.uid);
    }
    return '';
  }, [channelType, currentUser?.uid, selectedPeer?.uid]);

  useEffect(() => {
    setReplyToMsg(null);
    setReactPickerMsgId('');
    setDeleteMenuMsgId('');
    if (!open) return;
    if (channelType === 'group') {
      return subscribeGroupChatMessages(setMessages);
    }
    if (channelType === 'dm' && activeRoomId) {
      return subscribeDirectChatMessages(activeRoomId, setMessages);
    }
    setMessages([]);
    return undefined;
  }, [open, channelType, activeRoomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const usersByUid = useMemo(() => {
    const map = {};
    for (const u of usersList) {
      if (u?.uid) map[u.uid] = u;
    }
    return map;
  }, [usersList]);

  const filteredPeers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList
      .filter((u) => u.uid !== currentUser?.uid)
      .filter((u) => {
        if (!q) return true;
        return (
          String(u.displayName || '').toLowerCase().includes(q) ||
          String(u.email || '').toLowerCase().includes(q)
        );
      });
  }, [usersList, currentUser?.uid, userSearch]);

  const visibleMessages = useMemo(() => {
    const uid = currentUser?.uid;
    return (messages || []).filter((m) => {
      if (!m) return false;
      if (uid && Array.isArray(m.deletedFor) && m.deletedFor.includes(uid)) return false;
      return true;
    });
  }, [messages, currentUser?.uid]);

  if (!open) return null;

  const textAccess = evaluateChatSendAccess(currentUser, channelType, chatSettings, 'text');
  const audioAccess = evaluateChatSendAccess(currentUser, channelType, chatSettings, 'audio');
  const isCurrentChannelLocked =
    channelType === 'dm' ? chatSettings.directChatLocked : chatSettings.groupChatLocked;
  const canModerate =
    Boolean(currentUser?.isAdmin) || hasUserPermission(currentUser, 'canModerateChat');

  const getAccessDeniedLabel = (reason) => {
    if (reason === 'NOT_SIGNED_IN') {
      return isEn
        ? 'Sign in to send messages, files, and voice notes'
        : 'سجّل دخولك أولاً لإرسال الرسائل والملفات والتسجيلات الصوتية';
    }
    if (reason === 'BANNED') {
      return isEn
        ? 'Your account is suspended from sending messages.'
        : 'تم حظر حسابك من إرسال الرسائل في الدردشة.';
    }
    if (reason === 'NO_CHAT_PERMISSION') {
      return isEn
        ? 'Messaging permission is disabled for your account by the Admin.'
        : 'تم إيقاف صلاحية المراسلة لحسابك من قِبل الإدارة.';
    }
    if (reason === 'NO_AUDIO_PERMISSION') {
      return isEn
        ? 'Voice recording permission is disabled for your account.'
        : 'تم إيقاف صلاحية التسجيل الصوتي لحسابك.';
    }
    if (reason === 'CHAT_LOCKED_VERIFIED_ONLY') {
      return (
        chatSettings.lockNotice ||
        (isEn
          ? 'This chat is currently locked by Admin — ONLY Verified accounts ✓ & Admins can send messages.'
          : 'هذا الشات مقفول حالياً بأمر الأدمن — المراسلة متاحة للحسابات الموثّقة ✓ والأدمن فقط.')
      );
    }
    return isEn ? 'Unable to send message.' : 'تعذر إرسال الرسالة.';
  };

  const handleToggleLockCurrentChannel = async () => {
    if (!canModerate) return;
    setActionError('');
    try {
      const field = channelType === 'dm' ? 'directChatLocked' : 'groupChatLocked';
      await adminUpdateChatSettings(currentUser, {
        [field]: !isCurrentChannelLocked,
      });
    } catch {
      setActionError(isEn ? 'Failed to update chat lock' : 'تعذر تحديث حالة قفل الشات');
    }
  };

  const handleAttachmentPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setActionError('');
    try {
      const att = await readChatAttachment(file);
      setPendingAttachment(att);
    } catch (err) {
      const code = String(err?.message || '');
      if (code === 'FILE_TOO_LARGE') {
        setActionError(
          isEn
            ? 'File is too large (max 440 KB for direct files).'
            : 'حجم الملف كبير جداً (الحد الأقصى 440 كيلوبايت للملفات).'
        );
      } else {
        setActionError(isEn ? 'Failed to load selected file' : 'تعذر قراءة الملف المختار');
      }
    }
  };

  const handleSendTextOrAttachment = async (e) => {
    e?.preventDefault?.();
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    if (!textAccess.allowed) {
      setActionError(getAccessDeniedLabel(textAccess.reason));
      return;
    }
    const clean = textInput.trim();
    if ((!clean && !pendingAttachment) || sending) return;
    if (channelType === 'dm' && !selectedPeer?.uid) return;

    setSending(true);
    setActionError('');
    const savedText = clean;
    const savedAtt = pendingAttachment;
    const savedReply = replyToMsg;
    setTextInput('');
    setPendingAttachment(null);
    setReplyToMsg(null);
    setShowEmoji(false);

    try {
      const payload = {
        sender: currentUser,
        type: 'text',
        text: savedText,
        replyTo: savedReply,
        ...(savedAtt || {}),
      };
      if (channelType === 'group') {
        await sendGroupChatMessage(payload);
      } else {
        await sendDirectChatMessage({
          ...payload,
          recipientId: selectedPeer.uid,
        });
      }
    } catch (err) {
      setTextInput(savedText);
      if (savedAtt) setPendingAttachment(savedAtt);
      if (savedReply) setReplyToMsg(savedReply);
      setActionError(getAccessDeniedLabel(err?.message));
    } finally {
      setSending(false);
    }
  };

  const handleSelectReply = (msg) => {
    if (!msg || msg.deleted) return;
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    const snippet =
      msg.text?.trim() ||
      (msg.fileName ? `📎 ${msg.fileName}` : msg.type === 'audio' ? (isEn ? '🎤 Voice message' : '🎤 رسالة صوتية') : '');
    setReplyToMsg({
      id: msg.id,
      senderName: msg.senderName || 'User',
      type: msg.type === 'audio' ? 'audio' : 'text',
      text: snippet.slice(0, 180),
    });
    setReactPickerMsgId('');
    setDeleteMenuMsgId('');
    setTimeout(() => textInputRef.current?.focus(), 40);
  };

  const scrollToMessage = (msgId) => {
    if (!msgId) return;
    const el = msgRefs.current[msgId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(msgId);
      setTimeout(() => setHighlightedMsgId((prev) => (prev === msgId ? '' : prev)), 1600);
    }
  };

  const handleToggleReaction = async (msg, emoji) => {
    if (!currentUser?.uid) {
      onOpenAuth?.();
      return;
    }
    setReactPickerMsgId('');
    try {
      await toggleChatMessageReaction({
        channelType,
        messageId: msg.id,
        emoji,
        uid: currentUser.uid,
      });
    } catch {
      setActionError(isEn ? 'Could not update reaction' : 'تعذر تحديث التفاعل');
    }
  };

  const handleDeleteMessageMode = async (msg, mode) => {
    if (!msg?.id || !currentUser?.uid) return;
    setDeleteMenuMsgId('');
    try {
      if (mode === 'everyone' && !canModerateChatMessage(currentUser, msg)) return;
      if (channelType === 'group') {
        await deleteGroupChatMessage(msg.id, currentUser.uid, mode, currentUser);
      } else {
        await deleteDirectChatMessage(msg.id, currentUser.uid, mode, currentUser);
      }
    } catch {
      setActionError(isEn ? 'Could not delete message' : 'تعذر حذف الرسالة');
    }
  };

  const startVoiceRecording = async () => {
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    if (!audioAccess.allowed) {
      setActionError(getAccessDeniedLabel(audioAccess.reason));
      return;
    }
    setActionError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (recordTimerRef.current) clearInterval(recordTimerRef.current);
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 200) return;
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUrl = String(reader.result || '');
          if (!dataUrl) return;
          const savedReply = replyToMsg;
          setReplyToMsg(null);
          try {
            if (channelType === 'group') {
              await sendGroupChatMessage({
                sender: currentUser,
                type: 'audio',
                audioDataUrl: dataUrl,
                audioDuration: recordSeconds,
                replyTo: savedReply,
              });
            } else if (selectedPeer?.uid) {
              await sendDirectChatMessage({
                sender: currentUser,
                recipientId: selectedPeer.uid,
                type: 'audio',
                audioDataUrl: dataUrl,
                audioDuration: recordSeconds,
                replyTo: savedReply,
              });
            }
          } catch (err) {
            setActionError(getAccessDeniedLabel(err?.message));
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => {
          if (s >= 45) {
            stopVoiceRecording();
            return s;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setActionError(
        isEn
          ? 'Microphone access denied or unavailable.'
          : 'تعذر الوصول للميكروفون، يرجى السماح بالصوت في المتصفح.'
      );
    }
  };

  const stopVoiceRecording = () => {
    setRecording(false);
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
  };

  const jitsiRoomUrl =
    channelType === 'group'
      ? 'https://meet.jit.si/CodeLabIDE-Public-Community-Room'
      : selectedPeer
        ? `https://meet.jit.si/CodeLabIDE-${activeRoomId}`
        : 'https://meet.jit.si/CodeLabIDE-Public-Community-Room';

  const composerDisabledByRoom = channelType === 'dm' && !selectedPeer;
  const composerLocked = Boolean(currentUser && !textAccess.allowed);
  const canSubmit = !sending && !composerDisabledByRoom && !composerLocked && (Boolean(textInput.trim()) || Boolean(pendingAttachment));

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm ${
        isFullscreen ? 'p-0' : 'p-2.5 sm:p-3'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Community Chat & Calls' : 'الدردشة والمكالمات'}
      onClick={onClose}
    >
      <div
        data-testid="community-chat-modal"
        onClick={(e) => e.stopPropagation()}
        className={`w-full min-w-0 flex flex-col bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden ${
          isFullscreen
            ? 'h-[100dvh] rounded-none border-0'
            : 'max-h-[88dvh] sm:h-[92vh] sm:max-w-6xl rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700'
        }`}
      >
        {/* Top Bar — Always Pinned Exit & Call Actions */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-base font-bold truncate">
                {isEn ? 'Community Chat & Jitsi Calls' : 'الدردشة الجماعية والخاصة والمكالمات'}
              </h2>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isEn
                  ? 'Group room, private DMs, files & images, voice notes, emojis & Jitsi Meet calls'
                  : 'جروب عام + شات خاص + ملفات وصور + رسائل صوتية وإيموجي + مكالمات Jitsi Meet'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setJitsiOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                jitsiOpen
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {jitsiOpen ? <PhoneOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {jitsiOpen
                  ? isEn
                    ? 'Leave Call'
                    : 'إنهاء المكالمة'
                  : isEn
                    ? 'Jitsi Call'
                    : 'مكالمة Jitsi'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? (isEn ? 'Exit Fullscreen' : 'تصغير النافذة') : isEn ? 'Fullscreen' : 'ملء الشاشة'}
              className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              data-testid="chat-close-btn"
              onClick={onClose}
              aria-label={isEn ? 'Close' : 'إغلاق'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-500 hover:text-white text-xs font-bold transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Exit' : 'خروج'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick View Switcher Bar (< md) */}
        <div className="md:hidden shrink-0 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0b1120] flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="chat-mobile-switch-list-btn"
            onClick={() => setMobilePane('list')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              mobilePane === 'list'
                ? 'bg-sky-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>
              {isEn ? `Channels & Users (${usersList.length})` : `الأعضاء والغرف (${usersList.length})`}
            </span>
          </button>

          <button
            type="button"
            data-testid="chat-mobile-switch-chat-btn"
            onClick={() => setMobilePane('chat')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              mobilePane === 'chat'
                ? 'bg-emerald-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="truncate">
              {channelType === 'group'
                ? isEn
                  ? 'Group Chat'
                  : 'الجروب العام'
                : selectedPeer?.displayName || (isEn ? 'Direct Chat' : 'محادثة خاصة')}
            </span>
          </button>
        </div>

        {/* Main Split Layout */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Channels & Users Sidebar (Full pane on mobile when mobilePane === 'list', fixed sidebar on desktop) */}
          <aside
            className={`${
              mobilePane === 'list' ? 'flex flex-1 md:flex-none' : 'hidden md:flex'
            } md:w-72 shrink-0 md:border-e border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1120] p-3 flex-col gap-2.5 min-h-0 overflow-hidden`}
          >
            <button
              type="button"
              data-testid="chat-channel-group-btn"
              onClick={() => {
                setChannelType('group');
                setMobilePane('chat');
              }}
              className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                channelType === 'group'
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Public Group Chat' : 'الجروب العام (الجميع)'}</span>
              </span>
              {chatSettings.groupChatLocked && (
                <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" title={isEn ? 'Verified Only' : 'للموثقين فقط'} />
              )}
            </button>

            <div className="flex items-center justify-between px-1 pt-1 shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isEn ? `Users (${filteredPeers.length})` : `الأعضاء للمراسلة (${filteredPeers.length})`}
              </span>
              {chatSettings.directChatLocked && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-500">
                  <Lock className="w-3 h-3" />
                  <span>{isEn ? 'Verified ✓' : 'موثّقين ✓'}</span>
                </span>
              )}
            </div>

            {/* Smooth User Search */}
            <div className="relative shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={isEn ? 'Search users...' : 'ابحث عن مستخدم...'}
                className="w-full ps-8 pe-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto sidebar-scroll space-y-1.5 pe-0.5">
              {filteredPeers.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  {isEn ? 'No users match your search.' : 'لا يوجد أعضاء مطابقون للبحث.'}
                </div>
              ) : (
                filteredPeers.map((u) => {
                  const isSelected = channelType === 'dm' && selectedPeer?.uid === u.uid;
                  return (
                    <button
                      key={u.uid}
                      type="button"
                      data-testid={`chat-peer-${u.uid}`}
                      onClick={() => {
                        setSelectedPeer(u);
                        setChannelType('dm');
                        setMobilePane('chat');
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                        isSelected
                          ? 'bg-emerald-600 text-white shadow'
                          : 'bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-800 flex items-center justify-center shrink-0">
                          {u.photoURL ? (
                            <img src={u.photoURL} alt={u.displayName} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0 text-start">
                          <div className="flex items-center gap-1 truncate font-bold">
                            <span className="truncate">{u.displayName}</span>
                            {(u.isVerified || u.isAdmin) && (
                              <BadgeCheck
                                className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-white' : 'text-sky-500'}`}
                              />
                            )}
                            {u.isAdmin && <Shield className="w-3 h-3 text-amber-400 shrink-0" />}
                          </div>
                          <div
                            className={`text-[10px] truncate ${
                              isSelected ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            L{u.level || 1} · {u.xp || 0} XP
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md shrink-0 ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isEn ? 'Chat' : 'مراسلة'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Chat + Optional Jitsi Call Area */}
          <div
            className={`${
              mobilePane === 'chat' ? 'flex' : 'hidden md:flex'
            } flex-1 min-w-0 min-h-0 flex-col overflow-hidden`}
          >
            {jitsiOpen && (
              <div className="h-56 sm:h-72 shrink-0 border-b border-slate-700 bg-black relative">
                <iframe
                  src={`${jitsiRoomUrl}#config.prejoinPageEnabled=false&userInfo.displayName="${encodeURIComponent(
                    currentUser?.displayName || 'CodeLab User'
                  )}"`}
                  title="Jitsi Meet Call"
                  allow="camera; microphone; fullscreen; display-capture; autoplay"
                  className="w-full h-full border-0"
                />
              </div>
            )}

            {/* Channel Subheader */}
            <div className="shrink-0 px-3 sm:px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50/60 dark:bg-slate-900/50">
              <div className="font-bold flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobilePane('list')}
                  className="md:hidden inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold shrink-0"
                >
                  {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  <span>{isEn ? 'Users' : 'الأعضاء'}</span>
                </button>

                {channelType === 'group' ? (
                  <>
                    <Users className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="truncate">{isEn ? 'Global Developers Group' : 'جروب المطورين العام'}</span>
                  </>
                ) : selectedPeer ? (
                  <>
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate">
                      {isEn ? `Chat with ${selectedPeer.displayName}` : `محادثة مع ${selectedPeer.displayName}`}
                    </span>
                    {(selectedPeer.isVerified || selectedPeer.isAdmin) && (
                      <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    )}
                  </>
                ) : (
                  <span>{isEn ? 'Select a user to start a private chat' : 'اختر مستخدماً لبدء محادثة خاصة'}</span>
                )}

                {isCurrentChannelLocked && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 text-[10px] font-bold shrink-0">
                    <Lock className="w-3 h-3" />
                    <span>{isEn ? 'Verified Only ✓' : 'للموثقين ✓ فقط'}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canModerate && (
                  <button
                    type="button"
                    data-testid="chat-subheader-lock-btn"
                    onClick={handleToggleLockCurrentChannel}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                      isCurrentChannelLocked
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'border-amber-500/40 text-amber-600 dark:text-amber-300 hover:bg-amber-500/15'
                    }`}
                  >
                    {isCurrentChannelLocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    <span>
                      {isCurrentChannelLocked
                        ? isEn
                          ? 'Unlock Chat'
                          : 'فتح الشات'
                        : isEn
                          ? 'Lock (Verified ✓)'
                          : 'قفل للموثقين ✓'}
                    </span>
                  </button>
                )}

                {!jitsiOpen && (
                  <button
                    type="button"
                    onClick={() => setJitsiOpen(true)}
                    className="inline-flex items-center gap-1 text-emerald-500 hover:underline font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isEn ? 'Voice/Video Call' : 'مكالمة'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Lock / Ban / Permission Banner */}
            {composerLocked && (
              <div
                data-testid="chat-lock-banner"
                className="shrink-0 px-3 sm:px-4 py-2 bg-amber-500/15 border-b border-amber-500/30 text-amber-700 dark:text-amber-200 text-xs font-semibold flex items-center gap-2"
              >
                <Lock className="w-4 h-4 shrink-0 text-amber-500" />
                <span>{getAccessDeniedLabel(textAccess.reason)}</span>
              </div>
            )}

            {/* Messages Feed */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3">
              {visibleMessages.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-500">
                  {isEn ? 'No messages yet. Say hello!' : 'لا توجد رسائل بعد. ابدأ المحادثة الآن!'}
                </div>
              ) : (
                visibleMessages.map((m) => {
                  const isMine = currentUser?.uid === m.senderId;
                  const canDeleteEveryone = canModerateChatMessage(currentUser, m);
                  const canDeleteForMe = Boolean(currentUser?.uid);
                  const livePeer = usersByUid[m.senderId];
                  const isVerifiedSender = Boolean(
                    m.senderVerified || m.senderRole === 'admin' || livePeer?.isVerified || livePeer?.isAdmin
                  );
                  const reactionEntries =
                    !m.deleted && m.reactions && typeof m.reactions === 'object'
                      ? Object.entries(m.reactions).filter(([, list]) => Array.isArray(list) && list.length > 0)
                      : [];
                  const isReactOpen = reactPickerMsgId === m.id;
                  const isDeleteMenuOpen = deleteMenuMsgId === m.id;
                  const isHighlighted = highlightedMsgId === m.id;

                  return (
                    <div
                      key={m.id}
                      ref={(el) => {
                        if (el) msgRefs.current[m.id] = el;
                      }}
                      data-testid={`chat-msg-${m.id}`}
                      className={`group flex items-start gap-2.5 rounded-2xl transition-colors ${
                        isMine ? 'flex-row-reverse' : ''
                      } ${isHighlighted ? 'ring-2 ring-amber-400/70 bg-amber-500/10 p-1' : ''}`}
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                        {m.senderPhoto ? (
                          <img src={m.senderPhoto} alt={m.senderName} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-4 h-4 text-slate-400" />
                        )}
                      </div>

                      <div className="max-w-[82%] sm:max-w-[75%] flex flex-col gap-1">
                        <div
                          className={`rounded-2xl px-3.5 py-2 text-xs space-y-1.5 relative ${
                            m.deleted
                              ? 'bg-slate-800/40 text-slate-500 italic border border-slate-700/50'
                              : isMine
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 text-[10px] opacity-90">
                            <span className="font-bold flex items-center gap-1">
                              <span>{m.senderName}</span>
                              {isVerifiedSender && (
                                <BadgeCheck
                                  className={`w-3.5 h-3.5 ${isMine ? 'text-white' : 'text-sky-500'}`}
                                  title={isEn ? 'Verified Account' : 'حساب موثّق'}
                                />
                              )}
                              {m.senderRole === 'admin' && <Shield className="w-2.5 h-2.5 text-amber-300" />}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span>
                                {m.createdAt
                                  ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                  : ''}
                              </span>

                              {!m.deleted && (
                                <>
                                  <button
                                    type="button"
                                    data-testid={`chat-reply-btn-${m.id}`}
                                    onClick={() => handleSelectReply(m)}
                                    title={isEn ? 'Reply' : 'رد على الرسالة'}
                                    className="p-0.5 rounded hover:bg-black/15 transition-colors"
                                  >
                                    <Reply className="w-3 h-3" />
                                  </button>

                                  <button
                                    type="button"
                                    data-testid={`chat-react-btn-${m.id}`}
                                    onClick={() => {
                                      setDeleteMenuMsgId('');
                                      setReactPickerMsgId((prev) => (prev === m.id ? '' : m.id));
                                    }}
                                    title={isEn ? 'React' : 'تفاعل'}
                                    className="p-0.5 rounded hover:bg-black/15 transition-colors"
                                  >
                                    <Smile className="w-3 h-3" />
                                  </button>
                                </>
                              )}

                              {canDeleteForMe && (
                                <button
                                  type="button"
                                  data-testid={`chat-delete-menu-btn-${m.id}`}
                                  onClick={() => {
                                    setReactPickerMsgId('');
                                    setDeleteMenuMsgId((prev) => (prev === m.id ? '' : m.id));
                                  }}
                                  title={isEn ? 'Delete options' : 'خيارات الحذف'}
                                  className="p-0.5 rounded hover:text-rose-300 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Quick Emoji Reaction Bar */}
                          {isReactOpen && !m.deleted && (
                            <div
                              data-testid={`chat-react-bar-${m.id}`}
                              className="flex items-center gap-1 px-2 py-1 rounded-full bg-slate-900/95 border border-slate-700 shadow-lg w-fit"
                            >
                              {QUICK_REACTIONS.map((em) => (
                                <button
                                  key={em}
                                  type="button"
                                  onClick={() => handleToggleReaction(m, em)}
                                  className="w-6 h-6 rounded-full hover:bg-slate-700 text-sm flex items-center justify-center transition-transform hover:scale-110"
                                >
                                  {em}
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Delete Choice Popover (Delete for Me / Delete for Everyone) */}
                          {isDeleteMenuOpen && (
                            <div
                              data-testid={`chat-delete-options-${m.id}`}
                              className="p-2 rounded-xl bg-slate-900/95 text-slate-100 border border-slate-700 shadow-xl flex flex-wrap items-center gap-1.5 text-[11px]"
                            >
                              <button
                                type="button"
                                data-testid={`chat-delete-me-${m.id}`}
                                onClick={() => handleDeleteMessageMode(m, 'me')}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                              >
                                {isEn ? 'Delete for me' : 'حذف لديّ'}
                              </button>
                              {canDeleteEveryone && (
                                <button
                                  type="button"
                                  data-testid={`chat-delete-everyone-${m.id}`}
                                  onClick={() => handleDeleteMessageMode(m, 'everyone')}
                                  className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                                >
                                  {isEn ? 'Delete for everyone' : 'حذف عند الجميع'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setDeleteMenuMsgId('')}
                                className="px-2 py-1 rounded-lg text-slate-400 hover:text-white"
                              >
                                {isEn ? 'Cancel' : 'إلغاء'}
                              </button>
                            </div>
                          )}

                          {/* Quoted Reply Reference */}
                          {!m.deleted && m.replyTo?.id && (
                            <button
                              type="button"
                              onClick={() => scrollToMessage(m.replyTo.id)}
                              className={`w-full text-start px-2.5 py-1.5 rounded-lg border-s-2 text-[11px] transition-colors ${
                                isMine
                                  ? 'bg-black/20 border-white/70 text-sky-50 hover:bg-black/30'
                                  : 'bg-slate-200/70 dark:bg-slate-900/70 border-sky-500 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-900'
                              }`}
                            >
                              <div className="font-bold text-[10px] opacity-90">{m.replyTo.senderName}</div>
                              <div className="truncate opacity-80">{m.replyTo.text}</div>
                            </button>
                          )}

                          {m.deleted ? (
                            <div>{isEn ? 'Message deleted' : 'تم حذف هذه الرسالة'}</div>
                          ) : m.type === 'audio' && m.audioDataUrl ? (
                            <div className="pt-1">
                              <audio controls src={m.audioDataUrl} className="h-8 max-w-[220px]" />
                            </div>
                          ) : (
                            <>
                              {m.fileDataUrl && m.attachmentKind === 'image' && (
                                <div className="space-y-1">
                                  <img
                                    src={m.fileDataUrl}
                                    alt={m.fileName || 'Attachment'}
                                    className="max-h-56 rounded-xl border border-white/15 object-contain bg-black/20"
                                  />
                                  <a
                                    href={m.fileDataUrl}
                                    download={m.fileName || 'image.png'}
                                    className="inline-flex items-center gap-1 text-[10px] underline opacity-90"
                                  >
                                    <Download className="w-3 h-3" />
                                    <span>{m.fileName || (isEn ? 'Download image' : 'تنزيل الصورة')}</span>
                                  </a>
                                </div>
                              )}

                              {m.fileDataUrl && m.attachmentKind !== 'image' && (
                                <a
                                  href={m.fileDataUrl}
                                  download={m.fileName || 'file'}
                                  className={`flex items-center justify-between gap-2 p-2 rounded-xl border ${
                                    isMine
                                      ? 'border-white/25 bg-black/15 text-white'
                                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <FileCode2 className="w-4 h-4 shrink-0" />
                                    <div className="min-w-0">
                                      <div className="font-bold truncate">{m.fileName || 'file'}</div>
                                      <div className="text-[10px] opacity-75">{formatFileSize(m.fileSize)}</div>
                                    </div>
                                  </div>
                                  <Download className="w-4 h-4 shrink-0" />
                                </a>
                              )}

                              {m.text && (
                                <div className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</div>
                              )}
                            </>
                          )}
                        </div>

                        {/* Message Reactions Summary Pills */}
                        {reactionEntries.length > 0 && (
                          <div className={`flex flex-wrap items-center gap-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                            {reactionEntries.map(([emoji, uids]) => {
                              const reactedByMe = Boolean(currentUser?.uid && uids.includes(currentUser.uid));
                              return (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() => handleToggleReaction(m, emoji)}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border transition-colors ${
                                    reactedByMe
                                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                                      : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-700'
                                  }`}
                                >
                                  <span>{emoji}</span>
                                  <span className="font-mono text-[10px]">{uids.length}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <div className="shrink-0 p-2.5 sm:p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 relative space-y-2">
              {actionError && <div className="text-[11px] text-rose-500 font-semibold">{actionError}</div>}

              {replyToMsg && (
                <div
                  data-testid="chat-reply-preview"
                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border-s-4 border-sky-500 bg-sky-500/10 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-sky-400">
                      <Reply className="w-3 h-3" />
                      <span>
                        {isEn ? `Replying to ${replyToMsg.senderName}` : `الرد على ${replyToMsg.senderName}`}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{replyToMsg.text}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyToMsg(null)}
                    className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 shrink-0"
                    aria-label={isEn ? 'Cancel reply' : 'إلغاء الرد'}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {pendingAttachment && (
                <div className="flex items-center justify-between gap-2 p-2 rounded-xl border border-sky-500/40 bg-sky-500/10 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    {pendingAttachment.attachmentKind === 'image' ? (
                      <img
                        src={pendingAttachment.fileDataUrl}
                        alt={pendingAttachment.fileName}
                        className="w-9 h-9 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <FileCode2 className="w-5 h-5 text-sky-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="font-bold truncate">{pendingAttachment.fileName}</div>
                      <div className="text-[10px] text-slate-500">{formatFileSize(pendingAttachment.fileSize)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingAttachment(null)}
                    className="p-1 rounded-lg hover:bg-rose-500/20 text-rose-500 shrink-0"
                    aria-label={isEn ? 'Remove attachment' : 'إزالة المرفق'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {showEmoji && (
                <div className="absolute bottom-16 start-2.5 z-20 p-2.5 rounded-xl border border-slate-700 bg-[#1e293b] shadow-2xl grid grid-cols-6 sm:grid-cols-10 gap-1">
                  {EMOJI_LIST.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setTextInput((prev) => prev + em)}
                      className="w-7 h-7 rounded hover:bg-slate-700 text-base flex items-center justify-center"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.js,.ts,.jsx,.tsx,.html,.css,.py,.json,.md,.txt,.zip,.pdf,.sql,.php,.java,.cpp,.c"
                onChange={handleAttachmentPick}
                className="hidden"
              />

              <form onSubmit={handleSendTextOrAttachment} className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowEmoji((v) => !v)}
                  disabled={composerLocked || composerDisabledByRoom}
                  title={isEn ? 'Emojis' : 'إيموجي'}
                  aria-label={isEn ? 'Emojis' : 'إيموجي'}
                  className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-amber-400 shrink-0 disabled:opacity-40"
                >
                  <Smile className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  data-testid="chat-attach-file-btn"
                  onClick={() => {
                    if (!currentUser) {
                      onOpenAuth?.();
                      return;
                    }
                    fileInputRef.current?.click();
                  }}
                  disabled={composerLocked || composerDisabledByRoom}
                  title={isEn ? 'Attach file or image' : 'إرفاق ملف أو صورة'}
                  aria-label={isEn ? 'Attach file or image' : 'إرفاق ملف أو صورة'}
                  className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-sky-500 shrink-0 disabled:opacity-40"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                {recording ? (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold animate-pulse shrink-0"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>{recordSeconds}s</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="chat-mic-btn"
                    onClick={startVoiceRecording}
                    disabled={composerDisabledByRoom || (Boolean(currentUser) && !audioAccess.allowed)}
                    title={isEn ? 'Record Voice Message' : 'تسجيل رسالة صوتية'}
                    aria-label={isEn ? 'Record Voice Message' : 'تسجيل رسالة صوتية'}
                    className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-emerald-500 shrink-0 disabled:opacity-40"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                )}

                <input
                  ref={textInputRef}
                  type="text"
                  data-testid="chat-message-input"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  disabled={composerDisabledByRoom || composerLocked}
                  placeholder={
                    !currentUser
                      ? isEn
                        ? 'Sign in to chat...'
                        : 'سجّل دخولك...'
                      : composerLocked
                        ? isEn
                          ? 'Locked (Verified Only ✓)'
                          : 'مقفول للموثقين فقط'
                        : isEn
                          ? 'Type a message...'
                          : 'اكتب رسالتك...'
                  }
                  className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm outline-none focus:border-sky-500 disabled:opacity-50"
                />

                <button
                  type="submit"
                  data-testid="chat-send-btn"
                  disabled={!canSubmit && Boolean(currentUser)}
                  aria-label={isEn ? 'Send' : 'إرسال'}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shrink-0 disabled:opacity-45"
                >
                  <Send className="w-4 h-4" />
                  <span>{isEn ? 'Send' : 'إرسال'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
