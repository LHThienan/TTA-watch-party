import React, { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import SubscriptionPage from "../pages/SubscriptionPage";

export default function PremiumGuard({ children }) {
  const { isPremium } = useContext(AuthContext);
  return isPremium ? children : <SubscriptionPage />;
}
