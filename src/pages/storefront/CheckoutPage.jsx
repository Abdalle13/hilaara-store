import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, MapPin, CreditCard, Check, ArrowRight, ArrowLeft,
  Truck, Shield, ShoppingBag, Phone, Mail, Compass, Building, Smartphone,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getShippingZones } from '../../services/shippingService';
import { createOrder } from '../../services/orderService';
import { formatPrice, formatSomaliPhone } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { buildImageUrl } from '../../lib/imagekit';
import { DemoPaymentModal } from '../../components/checkout/DemoPaymentModal';
import {
  initiatePayment,
  processSimulation,
  recordPayOnDelivery,
} from '../../services/paymentService';
import { SOMALIA_REGIONS, getDistrictsByRegionName } from '../../data/somaliaLocations';

const STEPS = [
  { id: 1, label: 'Contact', icon: User },
  { id: 2, label: 'Shipping', icon: MapPin },
  { id: 3, label: 'Payment', icon: CreditCard },
];

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items, totalItems, subtotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [shippingZones, setShippingZones] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState(null);

  // Form State
  const [customerInfo, setCustomerInfo] = useState({
    fullName: profile?.full_name || '',
    phone: profile?.phone || '',
    email: user?.email || '',
  });

  const [shippingAddress, setShippingAddress] = useState({
    city: 'Banaadir',
    district: 'Hodan',
    streetAddress: '',
    deliveryInstructions: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('evc_plus');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [errors, setErrors] = useState({});

  // Mobile Money Simulation States
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [activePaymentOrder, setActivePaymentOrder] = useState(null);
  const [activePayment, setActivePayment] = useState(null);
  const [isProcessingSimulation, setIsProcessingSimulation] = useState(false);

  const [hasSavedLocation, setHasSavedLocation] = useState(false);

  // Sync profile, saved address from DB, and saved location from registration
  useEffect(() => {
    let active = true;

    async function loadSavedDetails() {
      let savedLoc = null;
      try {
        const raw = localStorage.getItem('hilaara_saved_location');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (!parsed.userId || !user?.id || parsed.userId === user.id) {
            savedLoc = parsed;
          }
        }
      } catch {}

      let dbAddress = null;
      if (isSupabaseConfigured && user?.id) {
        try {
          const { data } = await supabase
            .from('addresses')
            .select('full_name, phone, city, district, street_address')
            .eq('user_id', user.id)
            .order('is_default', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          if (data) dbAddress = data;
        } catch {}
      }

      if (!active) return;

      const resolvedName =
        dbAddress?.full_name || profile?.full_name || profile?.username || '';
      const resolvedPhone =
        savedLoc?.phone || dbAddress?.phone || profile?.phone || '';
      const resolvedEmail = user?.email || '';

      if (resolvedName || resolvedPhone || resolvedEmail) {
        setCustomerInfo((prev) => ({
          fullName: prev.fullName || resolvedName,
          phone: prev.phone || resolvedPhone,
          email: prev.email || resolvedEmail,
        }));
        if (resolvedPhone) {
          setPaymentPhone((prev) => prev || resolvedPhone);
        }
      }

      const rawCity = dbAddress?.city || savedLoc?.city || profile?.city;
      const rawDistrict = dbAddress?.district || savedLoc?.district || profile?.district;
      const rawStreet = dbAddress?.street_address || savedLoc?.streetAddress || '';
      const rawNotes = savedLoc?.deliveryNotes || '';

      if (rawCity || rawStreet) {
        setHasSavedLocation(true);
        const regionMatch = rawCity
          ? SOMALIA_REGIONS.find(
              (r) =>
                r.name.toLowerCase() === rawCity.toLowerCase() ||
                r.capital.toLowerCase() === rawCity.toLowerCase()
            )
          : null;

        setShippingAddress((prev) => ({
          city: regionMatch ? regionMatch.name : prev.city,
          district: rawDistrict || (regionMatch ? regionMatch.districts[0] : prev.district),
          streetAddress: prev.streetAddress || rawStreet,
          deliveryInstructions: prev.deliveryInstructions || rawNotes,
        }));
      }
    }

    loadSavedDetails();
    return () => { active = false; };
  }, [profile, user]);

  // Load Shipping Zones
  useEffect(() => {
    getShippingZones().then(({ data }) => {
      setShippingZones(data || []);
      // Default to first method of first zone
      if (data && data[0]?.methods?.[0]) {
        setSelectedMethod(data[0].methods[0]);
      }
    });
  }, []);

  // Update shipping method when region/city changes
  const handleCityChange = (newCity) => {
    const region = SOMALIA_REGIONS.find((r) => r.name === newCity) || SOMALIA_REGIONS[0];
    const targetZoneName = region ? region.zone : 'Mogadishu Metropolitan';
    const zone = shippingZones.find((z) => z.name === targetZoneName) || shippingZones[0];

    if (zone?.methods?.[0]) {
      setSelectedMethod(zone.methods[0]);
    }
    const districts = getDistrictsByRegionName(newCity);
    setShippingAddress((prev) => ({
      ...prev,
      city: newCity,
      district: districts[0] || '',
    }));
  };

  // Redirect if cart is empty
  if (items.length === 0) {
    return (
      <div className="bg-warm-ivory min-h-[75vh] flex items-center justify-center py-20 px-4">
        <div className="text-center max-w-md space-y-5">
          <div className="w-16 h-16 rounded-full bg-soft-beige flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 text-muted-text" />
          </div>
          <h1 className="font-serif text-2xl font-medium text-charcoal">Your cart is empty</h1>
          <p className="text-sm text-muted-text">Add items to your cart before proceeding to checkout.</p>
          <Link to="/shop">
            <Button variant="primary" size="md">Browse Collections</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Validation
  const validateStep1 = () => {
    const newErrors = {};
    if (!customerInfo.fullName.trim()) newErrors.fullName = 'Full name is required.';
    if (!user && customerInfo.email.trim() && !customerInfo.email.includes('@')) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!customerInfo.phone.trim()) {
      newErrors.phone = 'Somali contact phone is required.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!shippingAddress.city.trim()) newErrors.city = 'City is required.';
    if (!shippingAddress.district.trim()) newErrors.district = 'District or neighborhood is required.';
    if (!shippingAddress.streetAddress.trim()) newErrors.streetAddress = 'Street address / landmark is required.';
    if (!selectedMethod) newErrors.shippingMethod = 'Please select a delivery method.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (step === 2 && validateStep2()) {
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validateStep1() || !validateStep2()) {
      toast.error('Please fill in all required shipping and contact fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerInfo: {
          ...customerInfo,
          email: user?.email || customerInfo.email.trim() || 'guest@hilaara.com',
        },
        shippingAddress,
        shippingMethod: selectedMethod,
        items: items.map((i) => ({
          variantId: i.variantId,
          productId: i.productId,
          name: i.name,
          sku: i.sku,
          size: i.size,
          colorName: i.colorName,
          price: i.price,
          quantity: i.quantity,
        })),
        paymentMethod,
        userId: user?.id || null,
      };

      const { data: order, error } = await createOrder(payload);

      if (error || !order) {
        throw new Error(error?.message || 'Failed to generate order.');
      }

      // 1. Pay on Delivery flow: Direct order confirmation
      if (paymentMethod === 'pay_on_delivery') {
        await recordPayOnDelivery({
          orderId: order.id,
          orderNumber: order.order_number,
          amount: order.total_amount,
          payerPhone: customerInfo.phone,
        });

        clearCart();
        toast.success(`Order ${order.order_number} confirmed! Pay via mobile transfer on delivery.`);
        navigate(`/order-confirmation?orderNumber=${order.order_number}`);
        return;
      }

      // 2. Somali Mobile Money flow (EVC Plus, eDahab, ZAAD): Open simulation modal
      const { data: payment } = await initiatePayment({
        orderId: order.id,
        orderNumber: order.order_number,
        amount: order.total_amount,
        method: paymentMethod,
        payerPhone: customerInfo.phone,
      });

      setActivePaymentOrder(order);
      setActivePayment(payment);
      setIsDemoModalOpen(true);
    } catch (err) {
      console.error('[CheckoutPage] Order placement error:', err);
      toast.error(err.message || 'There was an issue processing your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleScenarioSelect = async (scenario) => {
    if (!activePaymentOrder) return null;
    setIsProcessingSimulation(true);

    try {
      const { data, error } = await processSimulation({
        paymentId: activePayment?.id,
        orderId: activePaymentOrder.id,
        orderNumber: activePaymentOrder.order_number,
        method: activePaymentOrder.payment_method,
        scenario,
      });

      if (error) {
        toast.error(error.message || 'Simulation error.');
        return { status: 'failed', message: error.message };
      }

      if (scenario === 'approved') {
        clearCart();
        toast.success(`Payment confirmed! Ref: ${data.transaction_reference}`);
        setTimeout(() => {
          setIsDemoModalOpen(false);
          navigate(`/order-confirmation?orderNumber=${activePaymentOrder.order_number}`);
        }, 800);

        return {
          status: 'paid',
          reference: data.transaction_reference,
          message: 'Payment approved successfully. Order is confirmed.',
        };
      }

      if (scenario === 'rejected') {
        toast.error('Simulation: Payment declined due to insufficient balance or user rejection.');
        return {
          status: 'failed',
          message: 'USSD prompt rejected. Check balance or switch to Pay on Delivery.',
        };
      }

      if (scenario === 'timeout') {
        toast.info('Simulation: USSD prompt expired (60s timeout).');
        return {
          status: 'pending',
          message: 'USSD push expired with no customer response.',
        };
      }

      if (scenario === 'cancelled') {
        setIsDemoModalOpen(false);
        toast.info('Payment simulation cancelled.');
        return { status: 'cancelled', message: 'Transaction aborted by user.' };
      }
    } catch (err) {
      console.error('[CheckoutPage] Scenario execution error:', err);
      toast.error('Simulation failed. Please try again.');
      return { status: 'failed', message: err.message };
    } finally {
      setIsProcessingSimulation(false);
    }
  };

  const deliveryFee = Number(selectedMethod?.fee || 0);
  const orderTotal = subtotal + deliveryFee;

  return (
    <div className="bg-warm-ivory min-h-screen py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Step Indicator */}
        <div className="mb-10 max-w-xl mx-auto">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-soft-beige -translate-y-1/2 z-0" />
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isDone = s.id < step;
              const isCurrent = s.id === step;
              return (
                <div key={s.id} className="relative z-10 flex flex-col items-center gap-1.5">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-medium text-xs transition-colors duration-200 ${
                      isDone
                        ? 'bg-charcoal text-white'
                        : isCurrent
                        ? 'bg-muted-olive text-white ring-4 ring-muted-olive/20'
                        : 'bg-white text-muted-text border border-soft-beige'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={`text-[11px] uppercase tracking-wider-brand font-medium ${isCurrent ? 'text-charcoal font-semibold' : 'text-muted-text'}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Main Checkout Form Steps */}
          <div className="lg:col-span-7 bg-white border border-soft-beige rounded-xs p-6 sm:p-8 shadow-soft">
            {/* STEP 1: Customer Contact */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-soft-beige pb-4">
                  <div>
                    <h2 className="font-serif text-2xl font-medium text-charcoal">Recipient Details</h2>
                    <p className="text-xs text-muted-text mt-1">
                      {user
                        ? 'Confirm who will receive this order and their courier contact number.'
                        : 'Checkout smoothly as a guest, or sign in to use your saved details.'}
                    </p>
                  </div>
                  {!user && (
                    <Link
                      to="/login?returnUrl=/checkout"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider-brand text-charcoal bg-warm-ivory border border-soft-beige px-3.5 py-2 rounded-xs hover:bg-soft-beige/60 transition-colors shrink-0"
                    >
                      <User className="w-3.5 h-3.5" />
                      Sign In
                    </Link>
                  )}
                </div>

                {/* Signed-in Account Verified Banner (avoids repeating email) */}
                {user && (
                  <div className="flex items-center justify-between gap-3 p-3.5 bg-warm-ivory/80 border border-soft-beige rounded-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-charcoal text-white flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-charcoal truncate">
                          @{profile?.username || profile?.full_name || 'Member'}
                        </p>
                        <p className="text-[11px] text-muted-text truncate">{user.email}</p>
                      </div>
                    </div>
                    <Badge variant="success" size="xs">Verified</Badge>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Recipient Full Name"
                      required
                      icon={User}
                      placeholder="e.g. Hassan Mohamed"
                      value={customerInfo.fullName}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, fullName: e.target.value })}
                      error={errors.fullName}
                    />

                    <Input
                      label="Somali Phone Number"
                      required
                      icon={Phone}
                      placeholder="e.g. +252 61 500 0000"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                      error={errors.phone}
                      helperText="For courier dispatch & mobile money"
                    />
                  </div>

                  {!user && (
                    <Input
                      label="Email Address (Optional)"
                      type="email"
                      icon={Mail}
                      placeholder="you@email.com — for digital receipt"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                      error={errors.email}
                    />
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <Button variant="primary" size="lg" onClick={handleNext} icon={ArrowRight} iconPosition="right">
                    Continue to Shipping
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: Shipping Destination & Zone */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-soft-beige pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="font-serif text-2xl font-medium text-charcoal">Delivery Address</h2>
                      {hasSavedLocation && (
                        <Badge variant="success" size="xs">Saved Address</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-text mt-1">
                      Confirm your delivery region, district, and preferred courier option.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs text-muted-olive hover:underline font-semibold uppercase tracking-wider-brand self-start sm:self-center"
                  >
                    Edit Recipient
                  </button>
                </div>

                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider-brand text-charcoal">
                        <Compass className="w-3.5 h-3.5 text-muted-olive" />
                        <span>Region (Gobolka) <span className="text-status-error">*</span></span>
                      </label>
                      <select
                        value={shippingAddress.city}
                        onChange={(e) => handleCityChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-warm-ivory/60 border border-soft-beige rounded-xs focus:outline-none focus:border-charcoal text-charcoal font-medium"
                      >
                        {SOMALIA_REGIONS.map((r) => (
                          <option key={r.id} value={r.name}>
                            {r.somaliName} — {r.capital}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider-brand text-charcoal">
                        <Building className="w-3.5 h-3.5 text-muted-olive" />
                        <span>District (Degmada) <span className="text-status-error">*</span></span>
                      </label>
                      <select
                        value={shippingAddress.district}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, district: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-warm-ivory/60 border border-soft-beige rounded-xs focus:outline-none focus:border-charcoal text-charcoal font-medium"
                      >
                        {getDistrictsByRegionName(shippingAddress.city).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Input
                    label="Street Address / Landmark"
                    required
                    icon={MapPin}
                    placeholder="e.g. Near KM4 Roundabout, Maka Al-Mukarama St"
                    value={shippingAddress.streetAddress}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, streetAddress: e.target.value })}
                    error={errors.streetAddress}
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider-brand text-charcoal block">
                      Courier Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Please call before dispatch or leave with building security"
                      value={shippingAddress.deliveryInstructions}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, deliveryInstructions: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-warm-ivory/60 border border-soft-beige rounded-xs focus:outline-none focus:border-charcoal text-charcoal resize-none placeholder:text-muted-text/60"
                    />
                  </div>

                  {/* Available Courier Methods */}
                  <div className="pt-2 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider-brand text-charcoal">
                      <Truck className="w-3.5 h-3.5 text-muted-olive" />
                      <span>Select Delivery Courier</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {shippingZones.flatMap((z) => z.methods || []).map((method) => {
                        const isSelected = selectedMethod?.id === method.id;
                        return (
                          <label
                            key={method.id}
                            className={`flex items-center justify-between p-4 border rounded-xs cursor-pointer transition-all ${
                              isSelected
                                ? 'border-charcoal bg-warm-ivory/80 shadow-xs ring-1 ring-charcoal/10'
                                : 'border-soft-beige hover:border-charcoal/40 bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-3.5">
                              <input
                                type="radio"
                                name="shippingMethod"
                                checked={isSelected}
                                onChange={() => setSelectedMethod(method)}
                                className="accent-charcoal w-4 h-4"
                              />
                              <div>
                                <span className="font-semibold text-sm text-charcoal block">{method.name}</span>
                                <span className="text-xs text-muted-text">{method.estimated_delivery_time}</span>
                              </div>
                            </div>
                            <span className="font-semibold text-sm text-charcoal bg-white px-2.5 py-1 rounded-xs border border-soft-beige">
                              {Number(method.fee) === 0 ? 'Free' : formatPrice(method.fee)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-soft-beige">
                  <Button variant="ghost" size="md" onClick={() => setStep(1)} icon={ArrowLeft} iconPosition="left">
                    Back
                  </Button>
                  <Button variant="primary" size="lg" onClick={handleNext} icon={ArrowRight} iconPosition="right">
                    Continue to Payment
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Payment Method Selection */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-soft-beige pb-4">
                  <div>
                    <h2 className="font-serif text-2xl font-medium text-charcoal">Payment Method</h2>
                    <p className="text-xs text-muted-text mt-1">
                      Choose your preferred Somali mobile wallet or pay upon delivery.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-xs text-muted-olive hover:underline font-semibold uppercase tracking-wider-brand self-start sm:self-center"
                  >
                    Edit Address
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'evc_plus', name: 'EVC Plus', provider: 'Hormuud Telecom', desc: 'Instant USSD push (*712*)', badge: 'Most Popular' },
                    { id: 'edahab', name: 'eDahab', provider: 'Somtel / Dahabshiil', desc: 'Instant USSD push (*789*)', badge: 'Nationwide' },
                    { id: 'zaad', name: 'ZAAD Service', provider: 'Telesom', desc: 'Instant USSD push (*880*)', badge: 'Somaliland' },
                    { id: 'pay_on_delivery', name: 'Pay on Delivery', provider: 'Courier Handover', desc: 'Cash or mobile transfer at door', badge: 'Mogadishu' },
                  ].map((pm) => {
                    const active = paymentMethod === pm.id;
                    return (
                      <label
                        key={pm.id}
                        className={`flex flex-col justify-between p-4 border rounded-xs cursor-pointer transition-all ${
                          active
                            ? 'border-charcoal bg-warm-ivory/80 shadow-xs ring-1 ring-charcoal/10'
                            : 'border-soft-beige hover:border-charcoal/40 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            <input
                              type="radio"
                              name="paymentMethod"
                              checked={active}
                              onChange={() => setPaymentMethod(pm.id)}
                              className="accent-charcoal mt-1 w-4 h-4"
                            />
                            <div>
                              <span className="font-semibold text-sm text-charcoal block">{pm.name}</span>
                              <span className="text-[11px] font-medium text-muted-olive block">{pm.provider}</span>
                            </div>
                          </div>
                          <Badge variant={active ? 'charcoal' : 'olive'} size="xs">{pm.badge}</Badge>
                        </div>
                        <span className="text-xs text-muted-text mt-2.5 pl-6 block">{pm.desc}</span>
                      </label>
                    );
                  })}
                </div>

                {paymentMethod !== 'pay_on_delivery' && (
                  <div className="p-4 bg-warm-ivory/80 border border-soft-beige rounded-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider-brand text-charcoal">
                        <Smartphone className="w-3.5 h-3.5 text-muted-olive" />
                        <span>Mobile Money Number</span>
                      </label>
                      <span className="text-[11px] text-muted-text">Auto-filled from your contact</span>
                    </div>
                    <input
                      type="tel"
                      placeholder={customerInfo.phone || 'e.g. +252 61 500 0000'}
                      value={paymentPhone || customerInfo.phone}
                      onChange={(e) => setPaymentPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-soft-beige rounded-xs focus:outline-none focus:border-charcoal text-charcoal font-medium"
                    />
                    <p className="text-[11px] text-muted-text">
                      A secure USSD payment prompt will be sent to this number when you confirm your order.
                    </p>
                  </div>
                )}

                <div className="pt-4 flex items-center justify-between border-t border-soft-beige">
                  <Button variant="ghost" size="md" onClick={() => setStep(2)} icon={ArrowLeft} iconPosition="left">
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handlePlaceOrder}
                    isLoading={submitting}
                    icon={Check}
                    iconPosition="right"
                  >
                    Confirm & Place Order ({formatPrice(orderTotal)})
                  </Button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column: Order Summary Sidebar */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-soft-beige rounded-xs p-6 shadow-soft space-y-5">
              <div className="flex items-center justify-between border-b border-soft-beige pb-4">
                <h3 className="font-serif text-lg font-medium text-charcoal">Order Summary</h3>
                <span className="text-xs text-muted-text">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
              </div>

              {/* Items Compact Preview */}
              <ul className="divide-y divide-soft-beige/70 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.variantId} className="py-3 flex items-center gap-3">
                    <div className="w-12 h-16 rounded-xs bg-soft-beige/50 shrink-0 overflow-hidden border border-soft-beige">
                      {item.image ? (
                        <img src={buildImageUrl(item.image, { width: 96, height: 128 })} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-text">
                          <ShoppingBag className="w-4 h-4 opacity-40" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-charcoal line-clamp-1">{item.name}</p>
                      <p className="text-[11px] text-muted-text">
                        {item.size} / {item.colorName} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-charcoal shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Price Calculations */}
              <div className="border-t border-soft-beige pt-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-muted-text">
                  <span>Subtotal</span>
                  <span className="font-medium text-charcoal">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-text">
                  <span>Delivery ({selectedMethod?.name || 'Standard'})</span>
                  <span className="font-medium text-charcoal">{formatPrice(deliveryFee)}</span>
                </div>
                <div className="border-t border-soft-beige pt-3 flex justify-between items-baseline text-sm">
                  <span className="font-semibold text-charcoal">Total Amount</span>
                  <span className="font-serif text-xl font-bold text-charcoal">{formatPrice(orderTotal)}</span>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="border-t border-soft-beige pt-4 space-y-2 text-[11px] text-muted-text">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-muted-olive shrink-0" />
                  <span>Secure SSL transaction and genuine product guarantee.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-muted-olive shrink-0" />
                  <span>Nationwide courier delivery across Somalia.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Somali Mobile Money Simulation Modal */}
      <DemoPaymentModal
        isOpen={isDemoModalOpen}
        order={activePaymentOrder}
        payment={activePayment}
        onScenarioSelect={handleScenarioSelect}
        onClose={() => setIsDemoModalOpen(false)}
        isProcessing={isProcessingSimulation}
      />
    </div>
  );
};

export default CheckoutPage;

