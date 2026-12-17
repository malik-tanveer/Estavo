'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Bell, CheckCheck, LoaderCircle } from 'lucide-react';
import { db } from '../../../lib/firebase';
import { useCurrentUser } from '../AuthProvider';

export default function NotificationsPanel({ onNavigateTab, onUnreadChange }) {
  const { user } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  const loadNotifications = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, 'notifications'),
          where('recipientUid', '==', user.uid),
          orderBy('createdAt', 'desc')
        )
      ).catch(() => null);
      const list = snap ? snap.docs.map((d) => ({ id: d.id, ...d.data() })) : [];
      setItems(list);
      onUnreadChange?.(list.filter((n) => !n.read).length);
    } finally {
      setLoading(false);
    }
  }, [user, onUnreadChange]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAsRead = async (notif) => {
    if (!db || notif.read) return;
    await updateDoc(doc(db, 'notifications', notif.id), { read: true });
    setItems((prev) => {
      const next = prev.map((x) => (x.id === notif.id ? { ...x, read: true } : x));
      onUnreadChange?.(next.filter((n) => !n.read).length);
      return next;
    });
  };

  const markAllRead = async () => {
    if (!db) return;
    const unread = items.filter((n) => !n.read);
    if (unread.length === 0) return;
    const batch = writeBatch(db);
    unread.forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
    setItems((prev) => prev.map((x) => ({ ...x, read: true })));
    onUnreadChange?.(0);
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <section className="registered-list">
      <div className="registered-list__head">
        <div>
          <h2>Notification Center ({unreadCount} unread)</h2>
          <p className="muted-note">
            Rent reminders, agreement expiry alerts, maintenance updates, and account notices.
          </p>
        </div>
        {unreadCount > 0 && (
          <button type="button" className="topbar-cta" onClick={markAllRead}>
            <CheckCheck size={16} /> Mark All as Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <Bell size={28} />
          <h3>All caught up</h3>
          <p>You have no notifications yet.</p>
        </div>
      ) : (
        <div className="registered-cards">
          {items.map((n) => (
            <article
              key={n.id}
              className="registered-item"
              style={{
                borderColor: !n.read ? 'var(--estavo-ink, #0B2E33)' : undefined,
              }}
            >
              <div className="registered-item__top">
                <span className="status-pill">{n.read ? 'Read' : 'Unread'}</span>
                <div className="row-actions">
                  {!n.read && (
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => markAsRead(n)}
                    >
                      Mark Read
                    </button>
                  )}
                  {n.linkTab && (
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => {
                        markAsRead(n);
                        onNavigateTab?.(n.linkTab);
                      }}
                    >
                      Open
                    </button>
                  )}
                </div>
              </div>
              <h3>{n.title}</h3>
              <p className="registered-item__sub">{n.message}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
