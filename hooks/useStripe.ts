import useRequest from "@/hooks/useRequest";

function useStripe() {
  const { makeRequest } = useRequest();
  const API = process.env.NEXT_PUBLIC_API_URL;

  const getSubscription = async () => {
    const url = `${API}/api/stripe/subscription`;
    const data = await makeRequest("GET", url);

    const interval = data.subscription.items.data[0].plan.interval;
    const quantity = data.subscription.items.data[0].quantity;
    const priceInCents = data.subscription.items.data[0].plan.amount;
    const price = priceInCents / 100;
    const status = data.subscription.status;
    const trialEnd = data.subscription.trial_end;
    const periodEnd = data.subscription.current_period_end;
    const subscriptionAmount = price * quantity;
    let discountedAmount = 0;

    const hasDiscounts = data.subscription.discounts && data.subscription.discounts.length > 0;
    console.log(data.subscription.discounts);

    if (hasDiscounts) {
      const discount = data.subscription.discount;
      const discountAmount = discount.coupon.amount_off;
      const discountPercent = discount.coupon.percent_off;
      const discountType = discount.coupon.amount_off ? "amount" : "percent";

      if (discountType === "amount") {
        discountedAmount = discountAmount / 100;
      } else {
        discountedAmount = subscriptionAmount * (discountPercent / 100);
      }
    }

    // calculate days left on the trial
    const today = new Date();
    const trialEndDate = new Date(trialEnd * 1000);
    const daysLeft = Math.ceil((trialEndDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // create a human readable date for the trial end
    const trialEndHuman = trialEndDate.toLocaleDateString("en-US");

    // create human readable date for the period end
    const periodEndHuman = new Date(periodEnd * 1000).toLocaleDateString("en-US");

    return {
      plan_type: interval === "year" ? "annually" : "monthly",
      price: interval === "year" ? 1500 : 139,
      quantity,
      discountedAmount,
      status,
      daysLeft,
      trialEndHuman,
      periodEndHuman,
    };
  }

  const createSubscription = async (frequency: string) => {
    const url = `${API}/api/stripe/subscription`;
    return await makeRequest("POST", url, { frequency });
  }

  const cancelSubscription = async () => {
    const url = `${API}/api/stripe/subscription`;
    return await makeRequest("DELETE", url);
  }

  const createCustomerPortalSession = async () => {
    const url = `${API}/api/stripe/create-customer-portal-session`;
    return await makeRequest("POST", url);
  }

  const createCheckoutSession = async (priceId: string, quantity: number, email: string) => {
    const envUrl = process.env.NEXT_PUBLIC_ENV === "development" ? "http://localhost:3000" : "https://docuvet.kreativeusa.com";
    const callback_url = `${envUrl}/subscription-created?`;
    const requestUrl = `${API}/api/stripe/create-checkout-session`;

    return await makeRequest("POST", requestUrl, {
      collect_payment_method: "if_required",
      price_id: priceId,
      quantity,
      email,
      callback_url,
    });
  }

  return {
    getSubscription,
    createSubscription,
    cancelSubscription,
    createCustomerPortalSession,
    createCheckoutSession,
  }
}

export default useStripe;