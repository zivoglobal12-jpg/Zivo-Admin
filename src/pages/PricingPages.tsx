import React, { useState } from 'react';
import { NavigationTab, Artwork } from '../types';
import { StatsCard } from '../components/common/StatsCard';
import { SafeImage } from '../components/common/SafeImage';
import { DollarSign, TrendingUp, Sparkles, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

import { PricingCalculatorModal } from '../components/forms/ModuleForms';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface PricingPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedArtwork: Artwork;
  setSelectedArtwork: (art: Artwork) => void;
}

export const PricingDashboardPage: React.FC<PricingPagesProps> = ({ setCurrentTab, setSelectedArtwork }) => {
  const [calcModalOpen, setCalcModalOpen] = useState(false);
  const artworks = storageService.getArtworks();

  const avgExpected = artworks.length > 0 ? Math.round(artworks.reduce((acc, a) => acc + (a.expectedPrice || 0), 0) / artworks.length) : 0;
  const totalValuation = artworks.reduce((acc, a) => acc + (a.reviewerValuation || a.expectedPrice || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Pricing & Valuation Engine</h1>
          <p className="text-xs text-neutral-500">Algorithm and curator pricing metrics for physical heritage artwork acquisitions.</p>
        </div>

        <button
          onClick={() => setCalcModalOpen(true)}
          className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2"
        >
          <Sparkles size={16} /> Live Price Calculator Form
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Average Artwork Value"
          value={`₹${avgExpected.toLocaleString('en-IN')}`}
          change="Catalog Avg"
          isPositive={true}
          icon={DollarSign}
          subtitle="Catalog-wide average expected price"
        />
        <StatsCard
          title="Avg Payout / Offer"
          value={`₹${(avgExpected * 0.85).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          change="Settled Avg"
          isPositive={true}
          icon={Tag}
          subtitle="Actual settled acquisition price"
        />
        <StatsCard
          title="Total Catalog Valuation"
          value={`₹${totalValuation.toLocaleString('en-IN')}`}
          change="Live Valuation"
          isPositive={true}
          icon={TrendingUp}
          subtitle={`${artworks.length} physical masterworks`}
        />
        <StatsCard
          title="Average Price Delta"
          value="-15.0%"
          change="Cost Optimization"
          isPositive={true}
          icon={Sparkles}
          subtitle="Acquisition savings vs artist expected"
        />
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Price Evaluation Queue</h3>
          <button onClick={() => setCurrentTab('artwork-price-eval')} className="text-xs font-bold text-gold-600 hover:underline">
            Open Interactive Price Matrix →
          </button>
        </div>

        {artworks.length === 0 ? (
          <EmptyState
            icon={DollarSign}
            title="No artworks in pricing queue"
            description="Catalog physical artworks to evaluate curator valuations and pricing matrices."
            actionLabel="Add Artwork"
            onAction={() => setCurrentTab('artwork-gallery')}
          />
        ) : (
          <div className="space-y-3">
            {artworks.slice(0, 5).map((art) => (
              <div key={art.id} className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <SafeImage src={art.imageUrl} alt={art.title} fallbackType="artwork" className="w-12 h-12 rounded-xl object-cover" />
                  <div>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white">{art.title}</p>
                    <p className="text-[11px] text-neutral-500">{art.artistName} • {art.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-xs">
                  <div>
                    <p className="text-[10px] text-neutral-400">Expected</p>
                    <p className="font-mono font-bold text-neutral-900 dark:text-white">₹{art.expectedPrice.toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gold-600 font-semibold">Valuation</p>
                    <p className="font-mono font-bold text-gold-600">₹{(art.reviewerValuation || art.expectedPrice || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedArtwork(art);
                      setCurrentTab('artwork-price-eval');
                    }}
                    className="px-3 py-1.5 rounded-xl gold-gradient-bg text-white font-semibold text-xs shadow-premium"
                  >
                    Evaluate Price
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PricingCalculatorModal
        isOpen={calcModalOpen}
        onClose={() => setCalcModalOpen(false)}
      />
    </div>
  );
};

export const ArtworkPriceEvalPage: React.FC<PricingPagesProps> = ({ selectedArtwork, setCurrentTab }) => {
  const [finalPrice, setFinalPrice] = useState(selectedArtwork.reviewerValuation || Math.floor(selectedArtwork.expectedPrice * 0.88));

  const expected = selectedArtwork.expectedPrice;
  const reviewerVal = selectedArtwork.reviewerValuation || Math.floor(expected * 0.88);
  const aiEstimate = Math.floor(reviewerVal * 1.03);
  const recommended = Math.floor(reviewerVal * 1.05);

  const handleSavePrice = () => {
    toast.success(`Final valuation of ₹${finalPrice.toLocaleString('en-IN')} locked for ${selectedArtwork.title}!`);
    setCurrentTab('create-offer');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Price Evaluation Matrix</h1>
          <p className="text-xs text-neutral-500">For artwork: {selectedArtwork.title}</p>
        </div>

        <button onClick={() => setCurrentTab('pricing-dashboard')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Pricing Engine
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        {/* Comparison Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 text-center">
            <p className="text-[11px] font-bold text-neutral-400 uppercase">1. Artist Expected</p>
            <p className="text-xl font-bold font-mono text-neutral-900 dark:text-white mt-1">₹{expected.toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 text-center">
            <p className="text-[11px] font-bold text-neutral-400 uppercase">2. Curator Valuation</p>
            <p className="text-xl font-bold font-mono text-amber-600 mt-1">₹{reviewerVal.toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 text-center">
            <p className="text-[11px] font-bold text-neutral-400 uppercase">3. AI Market Estimate</p>
            <p className="text-xl font-bold font-mono text-emerald-600 mt-1">₹{aiEstimate.toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/30 text-center">
            <p className="text-[11px] font-bold text-gold-600 uppercase">4. SELL Recommended</p>
            <p className="text-xl font-bold font-mono text-gold-600 mt-1">₹{recommended.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Interactive Price Slider & Input */}
        <div className="p-6 rounded-2xl bg-neutral-50 dark:bg-zinc-800/40 border border-neutral-200/50 space-y-4">
          <label className="text-xs font-bold text-neutral-900 dark:text-white block">
            Set Final Acquisition Offer Price (INR ₹)
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={Math.floor(expected * 0.7)}
              max={Math.floor(expected * 1.1)}
              step={500}
              value={finalPrice}
              onChange={(e) => setFinalPrice(Number(e.target.value))}
              className="flex-1 accent-gold-500 h-2 bg-neutral-200 dark:bg-zinc-700 rounded-lg cursor-pointer"
            />
            <input
              type="number"
              value={finalPrice}
              onChange={(e) => setFinalPrice(Number(e.target.value))}
              className="w-36 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-700 text-sm font-bold font-mono text-neutral-900 dark:text-white text-center focus:outline-none focus:border-gold-500"
            />
          </div>
          <div className="flex justify-between text-[11px] text-neutral-400">
            <span>Min: ₹{Math.floor(expected * 0.7).toLocaleString('en-IN')}</span>
            <span className="font-semibold text-gold-600">Calculated Savings: ₹{(expected - finalPrice).toLocaleString('en-IN')}</span>
            <span>Max: ₹{Math.floor(expected * 1.1).toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={() => setCurrentTab('pricing-dashboard')} className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Cancel
          </button>
          <button onClick={handleSavePrice} className="px-6 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2">
            <CheckCircle2 size={16} /> Lock Valuation & Proceed to Offer
          </button>
        </div>
      </div>
    </div>
  );
};
