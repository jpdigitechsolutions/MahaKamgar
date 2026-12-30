import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { HardHat, Phone, Mail, MapPin, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  const keyDistricts = [
    'पुणे (Pune)', 'मुंबई (Mumbai)', 'नाशिक (Nashik)', 'नागपूर (Nagpur)',
    'छ. संभाजीनगर (Chh. Sambhajinagar)', 'ठाणे (Thane)', 'कोल्हापूर (Kolhapur)',
    'सोलापूर (Solapur)', 'अहमदनगर (Ahmednagar)', 'सांगली (Sangli)', 'सातारा (Satara)',
    'जळगाव (Jalgaon)', 'अमरावती (Amravati)', 'नांदेड (Nanded)', 'लातूर (Latur)'
  ];

  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-12 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white">
                <HardHat className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">
                {t('brand.title')}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              {t('footer.about')}
            </p>
            <div className="flex items-center space-x-2 text-xs text-orange-400 bg-orange-950/40 border border-orange-900/60 rounded-lg p-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 text-orange-400" />
              <span>१००% मोफत व पारदर्शक मंच • दलालीला पूर्ण आळा</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              {t('footer.quick_links')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/workers" className="hover:text-orange-400 transition-colors">
                  {t('nav.find_workers')}
                </Link>
              </li>
              <li>
                <Link to="/hiring-requests" className="hover:text-orange-400 transition-colors">
                  {t('nav.hiring_requests')}
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-orange-400 transition-colors">
                  {t('nav.how_it_works')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-orange-400 transition-colors">
                  {t('cta.register_worker')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Top Maharashtra Districts */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              प्रमुख जिल्हे (Key Hubs)
            </h3>
            <ul className="space-y-1.5 text-xs">
              {keyDistricts.slice(0, 6).map((d, i) => (
                <li key={i} className="flex items-center space-x-1.5">
                  <span className="w-1 h-1 rounded-full bg-orange-500"></span>
                  <span>{d}</span>
                </li>
              ))}
              <li className="pt-1 text-[11px] text-orange-400 font-medium">
                + इतर सर्व २१ जिल्हे समाविष्ट
              </li>
            </ul>
          </div>

          {/* Support & Helpline */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              {t('footer.support')}
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-2.5">
                <Phone className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span className="text-white font-medium">1800-200-5566 (Toll Free)</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <Mail className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span>support@mahakamgar.in</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span>मंत्रालय, मुंबई, महाराष्ट्र - ४०००३२</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Attribution */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 {t('footer.rights')}</p>
          <p className="flex items-center space-x-1">
            <span>महाराष्ट्रातील कामगारांच्या सन्मानासाठी व स्वावलंबनासाठी समर्पित</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-current" />
          </p>
        </div>
      </div>
    </footer>
  );
};
