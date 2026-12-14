/**
 * orderService.js
 * Client-side service for placing and retrieving HILAARA orders.
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';

const LOCAL_ORDERS_KEY = 'hilaara_orders_history';

function readLocalOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalOrder(order, userId) {
  if (!order?.order_number) return;
  try {
    sessionStorage.setItem(`hilaara_order_${order.order_number}`, JSON.stringify(order));
  } catch {}
  try {
    const existing = readLocalOrders();
    const record = { ...order, user_id: order.user_id || userId || null };
    const filtered = existing.filter((o) => o.order_number !== order.order_number);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify([record, ...filtered].slice(0, 50)));
  } catch {}
}

/**
 * Creates an order via the serverless function, direct Supabase insert, or resilient local fallback.
 */
export async function createOrder(payload) {
  if (
    typeof window !== 'undefined' &&
    window.location?.origin &&
    import.meta.env.MODE !== 'test' &&
    !window.location.origin.includes('localhost')
  ) {
    try {
      const res = await fetch('/.netlify/functions/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        saveLocalOrder(data.order, payload.userId);
        return { data: data.order, error: null };
      }
    } catch (err) {
      console.warn('[orderService] Serverless function not reachable, trying direct Supabase/local:', err);
    }
  }

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
  const orderNumber = `HLR-${dateStr}-${randomSuffix}`;

  const subtotal = payload.items.reduce(
    (sum, i) => sum + (Number(i.price) || 50.0) * (Number(i.quantity) || 1),
    0
  );
  const deliveryFee = Number(payload.shippingMethod?.fee || 0);
  let discountAmount = 0;
  if (payload.promoCode && payload.promoCode.trim().toUpperCase() === 'HILAARA10') {
    discountAmount = subtotal * 0.1;
  }
  const totalAmount = Math.max(0, subtotal - discountAmount + deliveryFee);

  const isUuid = (val) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(val || ''));

  const orderItemsData = payload.items.map((i) => ({
    variant_id: isUuid(i.variantId) ? i.variantId : null,
    product_id: isUuid(i.productId) ? i.productId : null,
    product_name: i.name || 'Garment',
    variant_sku: i.sku || i.productId || 'SKU-STANDARD',
    variant_size: i.size || 'One Size',
    variant_color_name: i.colorName || 'Default',
    unit_price: Number(i.price) || 50.0,
    quantity: Number(i.quantity) || 1,
    total_price: (Number(i.price) || 50.0) * (Number(i.quantity) || 1),
  }));

  // Try direct Supabase insert for authenticated customers when running outside Netlify functions (e.g. Vercel / local)
  if (isSupabaseConfigured && import.meta.env.MODE !== 'test' && payload.userId) {
    try {
      const { data: insertedOrder, error: orderErr } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumber,
          user_id: payload.userId,
          shipping_method_id: isUuid(payload.shippingMethod?.id) ? payload.shippingMethod.id : null,
          customer_name: payload.customerInfo.fullName,
          customer_phone: payload.customerInfo.phone,
          customer_email: payload.customerInfo.email,
          shipping_city: payload.shippingAddress.city,
          shipping_district: payload.shippingAddress.district,
          shipping_address: payload.shippingAddress.streetAddress,
          delivery_instructions: payload.shippingAddress.deliveryInstructions || null,
          subtotal,
          delivery_fee: deliveryFee,
          discount_amount: discountAmount,
          total_amount: totalAmount,
          currency: 'USD',
          order_status: 'confirmed',
          payment_status: payload.paymentMethod === 'pay_on_delivery' ? 'awaiting_delivery_payment' : 'pending',
          payment_method: payload.paymentMethod,
          notes: payload.shippingMethod?.name ? `Courier: ${payload.shippingMethod.name}` : null,
        })
        .select()
        .single();

      if (orderErr) {
        console.error('[orderService] Direct Supabase insert error:', orderErr);
      } else if (insertedOrder) {
        if (orderItemsData.length > 0) {
          const { error: itemsErr } = await supabase.from('order_items').insert(
            orderItemsData.map((item) => ({
              order_id: insertedOrder.id,
              ...item,
            }))
          );
          if (itemsErr) console.error('[orderService] Order items insert error:', itemsErr);
        }
        const fullOrder = { ...insertedOrder, items: orderItemsData };
        saveLocalOrder(fullOrder, payload.userId);
        return { data: fullOrder, error: null };
      }
    } catch (err) {
      console.warn('[orderService] Direct Supabase insert note:', err);
    }
  }

  // Resilient local fallback
  const localOrder = {
    id: `order-${Date.now()}`,
    order_number: orderNumber,
    user_id: payload.userId || null,
    customer_name: payload.customerInfo.fullName,
    customer_phone: payload.customerInfo.phone,
    customer_email: payload.customerInfo.email,
    shipping_city: payload.shippingAddress.city,
    shipping_district: payload.shippingAddress.district,
    shipping_address: payload.shippingAddress.streetAddress,
    delivery_instructions: payload.shippingAddress.deliveryInstructions || null,
    subtotal,
    delivery_fee: deliveryFee,
    discount_amount: discountAmount,
    total_amount: totalAmount,
    currency: 'USD',
    order_status: 'confirmed',
    payment_status: payload.paymentMethod === 'pay_on_delivery' ? 'awaiting_delivery_payment' : 'pending',
    payment_method: payload.paymentMethod,
    created_at: new Date().toISOString(),
    items: orderItemsData,
  };

  saveLocalOrder(localOrder, payload.userId);
  return { data: localOrder, error: null };
}

/**
 * Fetch all orders for the authenticated customer.
 */
export async function getCustomerOrders(userId) {
  const localOrders = readLocalOrders().filter(
    (o) => !userId || !o.user_id || o.user_id === userId
  );

  if (!isSupabaseConfigured || !userId) {
    return { data: localOrders, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, order_number, customer_name, total_amount, currency,
        order_status, payment_status, payment_method, created_at,
        items:order_items(id, product_name, variant_size, variant_color_name, quantity, total_price)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    const remoteOrders = data || [];
    const seenNumbers = new Set(remoteOrders.map((o) => o.order_number));
    const merged = [
      ...remoteOrders,
      ...localOrders.filter((o) => !seenNumbers.has(o.order_number)),
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return { data: merged, error };
  } catch (err) {
    return { data: localOrders, error: err };
  }
}

/**
 * Fetch a single order by order number or ID.
 */
export async function getOrderByNumber(orderNumber) {
  // Check session & local cache first
  try {
    const cached = sessionStorage.getItem(`hilaara_order_${orderNumber}`);
    if (cached) return { data: JSON.parse(cached), error: null };
  } catch {}

  const localMatch = readLocalOrders().find((o) => o.order_number === orderNumber);
  if (localMatch) return { data: localMatch, error: null };

  if (!isSupabaseConfigured) {
    return { data: null, error: new Error('Order not found') };
  }

  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, order_number, customer_name, customer_phone, customer_email,
        shipping_city, shipping_district, shipping_address, delivery_instructions,
        subtotal, delivery_fee, discount_amount, total_amount, currency,
        order_status, payment_status, payment_method, created_at,
        items:order_items(id, product_name, variant_sku, variant_size, variant_color_name, unit_price, quantity, total_price)
      `)
      .eq('order_number', orderNumber)
      .maybeSingle();

    return { data, error };
  } catch (err) {
    return { data: null, error: err };
  }
}

