'use client';
import React from 'react';
import { MEDIA } from '../data/products';
import { culinaryUses } from '../data/content';
import { useSite } from './SiteContext';
import { JarLabelSpecCard } from './BrandMark';
import { ResilientImage } from './ResilientImage';

export const HeritageSection: React.FC = () => {
  const { t } = useSite();
  return (
    <>
      {/* Section: Heritage & Packaging */}
      <section
        id="heritage"
        className="py-20 lg:py-28 border-t border-[#E5DEC9] bg-[#F4EFE4]/60"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16 lg:space-y-24">
          {/* Editorial Countryside Story */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#637069] flex items-center gap-2">
                <span>{t("Mewat Region", "मेवात")}</span>
                <span aria-hidden="true">·</span>
                <span>{t("Buffalo Milk Tradition", "भैंस के दूध की परंपरा")}</span>
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#143326] mt-3 leading-[1.12]">
                {t("Rooted in Mewat’s Everyday Kitchens", "मेवात की रसोई से, आपके घर तक")}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#33423B] mt-5">
                {t("Across the agricultural heartland of Mewat, buffalo ghee has always been the foundation of daily family meals—from morning parathas to slow-simmered lentils and winter halwa.", "मेवात के खेत-खलिहान वाले इलाक़े में भैंस का घी हमेशा से रोज़ के खाने की जान रहा है। सुबह के पराठे हों, धीमी आँच की दाल या सर्दियों का हलवा।")}
              </p>
              <p className="text-[15px] leading-relaxed text-[#33423B] mt-4">
                {t("Mewati Ghee stays focused on one product alone: pure buffalo ghee prepared from buffalo milk fat and packed in transparent glass jars so its natural golden hue and fine granular texture remain clearly visible.", "हम एक ही चीज़ बनाते हैं: भैंस के दूध का शुद्ध घी। साफ़ काँच के जार में देते हैं, ताकि घी का सुनहरा रंग और दाना आप अपनी आँखों से देख सकें।")}
              </p>

              <div className="mt-8 pt-6 border-t border-[#D8CCB6] grid grid-cols-2 gap-6">
                <div>
                  <span className="font-display text-2xl font-semibold text-[#143326] block">
                    {t("Single-Origin Focus", "सिर्फ़ भैंस का घी")}
                  </span>
                  <p className="text-xs text-[#4F5E56] mt-1 leading-relaxed">
                    {t("Exclusively buffalo milk ghee—never blended with other fats or oils.", "इसमें कोई दूसरा तेल या चिकनाई नहीं मिलाते।")}
                  </p>
                </div>
                <div>
                  <span className="font-display text-2xl font-semibold text-[#143326] block">
                    {t("Clear Glass Vessels", "साफ़ काँच के जार")}
                  </span>
                  <p className="text-xs text-[#4F5E56] mt-1 leading-relaxed">
                    {t("Airtight transparent jars protect aroma without imparting plastic taste.", "हवाबंद जार में ख़ुशबू बनी रहती है, प्लास्टिक का स्वाद नहीं आता।")}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="w-full h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] overflow-hidden border border-[#D8CCB6] bg-[#EAE3D3]">
                <ResilientImage
                  src={MEDIA.countryside}
                  alt="Morning golden light over green farmlands and low hills in the Mewat countryside"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Packaging & Honest Label Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <JarLabelSpecCard />
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <p className="text-xs font-medium text-[#637069] flex items-center gap-2">
                <span>{t("Transparent Packaging", "साफ़ पैकिंग")}</span>
                <span aria-hidden="true">·</span>
                <span>{t("Straightforward Labelling", "सीधी जानकारी")}</span>
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#143326] leading-[1.15]">
                {t("What You See Through the Glass Is What You Cook With", "जो काँच में दिखता है, वही आपकी रसोई में आता है")}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#33423B]">
                {t("Each jar of Mewati Buffalo Ghee is dressed in an understated cream cotton-tone label printed in forest green with subtle golden geometry—leaving the clear glass open so you can inspect the golden ghee inside at a glance.", "हर जार पर क्रीम और हरे रंग का सादा लेबल है। बाक़ी काँच खुला है, ताकि अंदर का सुनहरा घी एक नज़र में दिख जाए।")}
              </p>

              <dl className="divide-y divide-[#D8CCB6] border-t border-b border-[#D8CCB6] pt-1">
                <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-xs font-medium text-[#55625B]">{t("Ingredient List", "किससे बना")}</dt>
                  <dd className="text-sm font-medium text-[#143326]">
                    {t("Clarified Butter (Buffalo Milk Fat)", "भैंस के दूध की चिकनाई से बना घी")}
                  </dd>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-xs font-medium text-[#55625B]">{t("Jar Format", "जार")}</dt>
                  <dd className="text-sm text-[#2C3A33]">
                    {t("Transparent reusable glass jar with airtight metal lid", "साफ़ काँच का जार, हवाबंद ढक्कन, बाद में भी काम आए")}
                  </dd>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-xs font-medium text-[#55625B]">{t("Available Volumes", "कितने में मिलता है")}</dt>
                  <dd className="text-sm text-[#2C3A33] tabular-nums">
                    {t("250 ml · 500 ml · 1 Litre · Multi-Jar Packs", "250 मि.ली. · 500 मि.ली. · 1 लीटर · बचत पैक")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Traditional Indian Kitchen Uses */}
      <section
        id="kitchen-uses"
        className="py-20 lg:py-28 border-t border-[#E5DEC9] bg-[#FAF8F3]"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#637069] flex items-center gap-2">
              <span>{t("In the Kitchen", "रसोई में")}</span>
              <span aria-hidden="true">·</span>
              <span>{t("Culinary Versatility", "हर खाने में")}</span>
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#143326] mt-3 leading-[1.12]">
              {t("From Morning Rotis to Brass-Pot Halwa", "सुबह की रोटी से लेकर हलवे तक")}
            </h2>
            <p className="text-[15px] leading-relaxed text-[#33423B] mt-4">
              {t("Prized across traditional Indian kitchens for its full-bodied aroma and clean finish, Mewati Buffalo Ghee moves effortlessly from everyday seasoning to festive cooking.", "रोज़ का तड़का हो या त्योहार की मिठाई, भैंस के घी की ख़ुशबू हर खाने में जँचती है।")}
            </p>
          </div>

          {/* Wide Editorial Kitchen Photograph */}
          <div className="mt-10 aspect-[16/9] max-h-[540px] w-full overflow-hidden border border-[#E5DEC9] bg-[#EFEAE0]">
            <ResilientImage
              src={MEDIA.kitchenScene}
              alt="Traditional Indian kitchen with brass utensils, clay pot, transparent glass jar of buffalo ghee, and wooden spoon drizzling golden ghee onto flatbread and yellow dal"
              className="w-full h-full object-cover"
            />
          </div>

          {/* 3-Column Editorial Culinary Guide */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 pt-8 border-t border-[#E5DEC9]">
            {culinaryUses(t).map((use) => (
              <article key={use.index} className="space-y-3">
                <p className="text-xs font-medium text-[#637069]">{use.dishes}</p>
                <h3 className="font-display text-2xl font-semibold text-[#143326] leading-snug">
                  <span className="text-[#B8862D] mr-1.5 tabular-nums">{use.index}</span>
                  {use.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#3B4A42]">{use.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
