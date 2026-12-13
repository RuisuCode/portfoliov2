import { memo, useCallback, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, ChevronDown, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from 'react-i18next'

const email = "theboss7lol@gmail.com";
type EmailProvider = "gmail" | "outlook" | "native";

const emailProviderLabels: Record<EmailProvider, string> = {
  gmail: "Gmail",
  outlook: "Outlook",
  native: "Aplicación predeterminada",
};

type ContactFormData = {
  name: string;
  subject: string;
  message: string;
};

function ContactForm() {
  const { t } = useTranslation()
  const [contactForm, setContactForm] = useState<ContactFormData>({
    name: "",
    subject: "",
    message: "",
  });
  const [showEmailPicker, setShowEmailPicker] = useState(false);
  const [selectedProvider, setSelectedProvider] =
    useState<EmailProvider>("gmail");

  const openEmailProvider = useCallback(
    (provider: EmailProvider) => {
      const subject = encodeURIComponent(
        contactForm.subject || "Consulta desde Portfolio",
      );
      const body = encodeURIComponent(
        `Hola,\n\nSoy ${contactForm.name}.\n\n${contactForm.message}`,
      );

      const links = {
        gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${subject}&body=${body}`,
        outlook: `https://outlook.office.com/mail/deeplink/compose?to=${email}&subject=${subject}&body=${body}`,
        native: `mailto:${email}?subject=${subject}&body=${body}`,
      };

      window.open(links[provider], "_blank");
      setShowEmailPicker(false);
    },
    [contactForm],
  );

  const handleSendMessage = useCallback(() => {
    if (!contactForm.name.trim() || !contactForm.message.trim()) {
      toast.error(t('porFavorCompletaTuNombreYElMensaje', 'Por favor completa tu nombre y el mensaje.'));
      return;
    }

    openEmailProvider(selectedProvider);
  }, [contactForm, openEmailProvider, selectedProvider, t]);

  const selectEmailProvider = useCallback((provider: EmailProvider) => {
    setSelectedProvider(provider);
    setShowEmailPicker(false);
  }, []);

  return (
    <div className="bg-[var(--bg)]/40 backdrop-blur-3xl border border-[var(--text)]/10 rounded-3xl p-8 md:p-16 space-y-12 shadow-[0_0_100px_rgba(36,0,70,0.2)]">
      <div className="space-y-4">
        <h3 className="text-4xl font-bold text-[var(--text)] tracking-tight">
          {t('iniciarConversacion', 'Iniciar Conversación')}
        </h3>
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse shadow-[0_0_10px_var(--primary)]" />
          <p className="text-[var(--text)]/30 text-[10px] uppercase tracking-[0.2em] font-bold">
            {t('disponibleParaProyectos', 'Disponible para proyectos')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[var(--text)]/30 ml-2">
            {t('identidad', 'Identidad')}
          </label>
          <input
            type="text"
            placeholder={t('tuNombre', 'Tu nombre')}
            value={contactForm.name}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                name: e.target.value,
              }))
            }
            className="w-full bg-[var(--text)]/5 border border-[var(--text)]/10 rounded-2xl px-6 py-4 text-[var(--text)] placeholder:text-[var(--text)]/20 focus:outline-hidden focus:border-[var(--primary)]/50 focus:bg-[var(--text)]/10 transition-all duration-300"
          />
        </div>
        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[var(--text)]/30 ml-2">
            {t('asunto', 'Asunto')}
          </label>
          <input
            type="text"
            placeholder={t('asunto', 'Asunto')}
            value={contactForm.subject}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                subject: e.target.value,
              }))
            }
            className="w-full bg-[var(--text)]/5 border border-[var(--text)]/10 rounded-2xl px-6 py-4 text-[var(--text)] placeholder:text-[var(--text)]/20 focus:outline-hidden focus:border-[var(--primary)]/50 focus:bg-[var(--text)]/10 transition-all duration-300"
          />
        </div>
        <div className="col-span-1 md:col-span-2 space-y-3">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[var(--text)]/30 ml-2">
            {t('mensaje', 'Mensaje')}
          </label>
          <textarea
            rows={5}
            placeholder={t('describeTuPropuesta', 'Describe tu propuesta...')}
            value={contactForm.message}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                message: e.target.value,
              }))
            }
            className="w-full bg-[var(--text)]/5 border border-[var(--text)]/10 rounded-3xl px-6 py-5 text-[var(--text)] placeholder:text-[var(--text)]/20 focus:outline-hidden focus:border-[var(--primary)]/50 focus:bg-[var(--text)]/10 transition-all duration-300 resize-none"
          />
        </div>
      </div>

      <div className="relative w-full md:w-auto">
        <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
          <motion.button
            type="button"
            onClick={handleSendMessage}
            className="group relative flex w-full items-center justify-center gap-4 overflow-hidden rounded-2xl bg-[var(--secondary)] px-12 py-5 text-white transition-all duration-500 hover:opacity-90 sm:flex-1 md:w-auto md:flex-none"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="absolute inset-0 bg-linear-to-r from-[#e0c4ff]/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            <span className="relative z-10 text-xs font-bold uppercase tracking-widest">
              {t('enviarMensaje', 'Enviar Mensaje')}
            </span>
            <ArrowUpRight
              size={18}
              className="relative z-10 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </motion.button>

          <motion.button
            type="button"
            aria-label={t('elegirProveedorDeCorreoSeleccionadoVal', 'Elegir proveedor de correo. Seleccionado: {{val}}', { val: emailProviderLabels[selectedProvider] })}
            aria-haspopup="menu"
            aria-expanded={showEmailPicker}
            aria-controls="email-provider-menu"
            onClick={() => setShowEmailPicker((current) => !current)}
            className="inline-flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--text)]/10 bg-[var(--text)]/5 px-5 py-5 text-sm font-medium text-[var(--text)]/80 transition-colors hover:bg-[var(--text)]/10 sm:w-auto"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Settings2 size={18} />
            <span>{emailProviderLabels[selectedProvider]}</span>
            <ChevronDown
              size={16}
              className={`transition-transform ${showEmailPicker ? "rotate-180" : ""}`}
            />
          </motion.button>
        </div>

        <AnimatePresence>
          {showEmailPicker && (
            <motion.div
              id="email-provider-menu"
              role="menu"
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute bottom-full left-0 z-50 mb-4 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111111]/90 p-2 shadow-2xl backdrop-blur-2xl sm:left-auto sm:right-0 sm:w-64"
            >
              <div className="border-b border-[var(--text)]/5 px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-[var(--text)]/30">
                {t('escogeTuServicio', 'Escoge tu servicio')}
              </div>
              {(["gmail", "outlook", "native"] as const).map((provider) => (
                <button
                  key={provider}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selectedProvider === provider}
                  onClick={() => selectEmailProvider(provider)}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-xs font-medium text-[var(--text)]/70 transition-all hover:bg-[var(--text)]/5 hover:text-[var(--text)]"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      provider === "gmail"
                        ? "bg-red-500"
                        : provider === "outlook"
                          ? "bg-blue-500"
                          : "bg-[var(--primary)]"
                    }`}
                  />
                  <span className="flex-1">{emailProviderLabels[provider]}</span>
                  {selectedProvider === provider && <Check size={16} />}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

export default memo(ContactForm);
