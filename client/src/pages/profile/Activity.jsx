import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import notifications from '../../services/notificationService';
import products from '../../services/productService';
import { useSocket } from '../../hooks/useSocket.js';
import { useToast } from '../../hooks/useToast.js';

export default function Activity({ tab }) {
  const { socket } = useSocket();
  const { addToast } = useToast();
  const [items, setItems] = useState(null);
  const inbox = tab === 'notifications';

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = inbox ? await notifications.getNotifications() : await products.getMyListings();
        if (active) setItems(inbox ? data.notifications : data.products);
      } catch {
        if (active) setItems(false);
      }
    }
    load();
    socket?.on('notification', load);
    return () => {
      active = false;
      socket?.off('notification', load);
    };
  }, [inbox, socket]);

  async function markRead(id) {
    try {
      await notifications.markAsRead(id);
      setItems(list => list.map(item => item._id === id ? { ...item, isRead: true } : item));
      window.dispatchEvent(new Event('notifications:read'));
    } catch {
      addToast('Could not update notification.', 'error');
    }
  }

  if (items === null) return <p>Loading…</p>;
  if (!items) return <p>Could not load your activity. Please refresh.</p>;
  if (!items.length) return inbox ? <p>No notifications yet.</p> :
    <Link className="underline" to="/products/new">Post your first listing</Link>;
  return <ul className="divide-y">
    {items.map(item => <li className="flex items-center justify-between gap-3 py-4" key={item._id}>
      <div>
        <h3 className="font-semibold">{item.title}</h3>
        <p className="text-sm text-slate-600">{inbox ? item.message : item.status + ' · ₹' + item.sellingPrice}</p>
      </div>
      {inbox ? !item.isRead && <button className="text-sm underline" onClick={() => markRead(item._id)}>Mark read</button>
        : <Link className="underline" to={'/products/' + item._id}>Manage</Link>}
    </li>)}
  </ul>;
}
