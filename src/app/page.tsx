"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthModal from "@/components/AuthModal";
import CreatePostModal from "@/components/CreatePostModal";
import PostDetailModal from "@/components/PostDetailModal";
import ContactModal from "@/components/ContactModal";
import ShareSheetModal from "@/components/ShareSheetModal";
import ImageLightboxModal from "@/components/ImageLightboxModal";
import ConfirmActionModal from "@/components/ConfirmActionModal";
import HomeView from "@/components/views/HomeView";
import UniverseFeedView from "@/components/views/UniverseFeedView";
import HallOfFameView from "@/components/views/HallOfFameView";
import { ProfileView, TermsView } from "@/components/views/ProfileAndTermsView";
import AdminDashboardView from "@/components/views/AdminDashboardView";
import { useBreakr } from "@/context/BreakrContext";

export default function BreakrClubPage() {
  const { view, toast } = useBreakr();

  return (
    <div className="min-h-screen flex flex-col bg-breakr-dark text-white">
      <Header />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-8">
        {view === "home" && <HomeView />}
        {view === "quebre" && <UniverseFeedView universe="quebre" />}
        {view === "arte" && <UniverseFeedView universe="arte" />}
        {view === "hall" && <HallOfFameView />}
        {view === "profile" && <ProfileView />}
        {view === "terms" && <TermsView />}
        {view === "admin" && <AdminDashboardView />}
      </main>

      <Footer />

      {/* Modais Globais */}
      <AuthModal />
      <CreatePostModal />
      <PostDetailModal />
      <ContactModal />
      <ShareSheetModal />
      <ImageLightboxModal />
      <ConfirmActionModal />

      {/* Notificação Flutuante */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-breakr-lime text-black border-2 border-black px-5 py-3 text-[12px] font-extrabold uppercase tracking-wider shadow-[4px_4px_0px_#000] max-w-[92vw] text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
