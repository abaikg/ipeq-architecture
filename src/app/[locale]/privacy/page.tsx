import { useTranslations } from 'next-intl';

export default async function PrivacyPolicy(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  const { locale } = params;

  // We'll use a simple static structure for now since it's a legal page
  const content = {
    ru: {
      title: "Политика конфиденциальности",
      updated: "Последнее обновление: 25 апреля 2024",
      intro: "Ваша конфиденциальность важна для нас. В IPEQ Architecture мы стремимся защищать ваши персональные данные.",
      sections: [
        {
          h: "1. Сбор информации",
          p: "Мы собираем только те данные, которые вы добровольно предоставляете нам через формы обратной связи: имя, номер телефона и комментарии к заказу."
        },
        {
          h: "2. Использование данных",
          p: "Предоставленная вами информация используется исключительно для связи с вами, предоставления консультаций и выполнения ваших заказов."
        },
        {
          h: "3. Защита информации",
          p: "Мы принимаем все необходимые технические и организационные меры для защиты ваших персональных данных от несанкционированного доступа."
        },
        {
          h: "4. Передача третьим лицам",
          p: "Мы не продаем и не передаем ваши персональные данные третьим лицам, за исключением случаев, предусмотренных законодательством."
        }
      ]
    },
    en: {
      title: "Privacy Policy",
      updated: "Last updated: April 25, 2024",
      intro: "Your privacy is important to us. At IPEQ Architecture, we are committed to protecting your personal data.",
      sections: [
        {
          h: "1. Information Collection",
          p: "We only collect data that you voluntarily provide to us through feedback forms: name, phone number, and order comments."
        },
        {
          h: "2. Use of Data",
          p: "The information you provide is used exclusively to contact you, provide consultations, and fulfill your orders."
        },
        {
          h: "3. Information Protection",
          p: "We take all necessary technical and organizational measures to protect your personal data from unauthorized access."
        },
        {
          h: "4. Third-Party Disclosure",
          p: "We do not sell or transfer your personal data to third parties, except as required by law."
        }
      ]
    },
    kg: {
      title: "Купуялуулук саясаты",
      updated: "Акыркы жаңыртуу: 25-апрель, 2024",
      intro: "Сиздин купуялыгыңыз биз үчүн маанилүү. IPEQ Architecture компаниясында биз сиздин жеке маалыматтарыңызды коргоого умтулабыз.",
      sections: [
        {
          h: "1. Маалыматтарды чогултуу",
          p: "Биз сиз тараптан байланыш формалары аркылуу өз ыктыярыңыз менен берилген маалыматтарды гана чогултабыз: аты-жөнү, телефон номери жана буйрутма боюнча комментарийлер."
        },
        {
          h: "2. Маалыматтарды колдонуу",
          p: "Сиз берген маалыматтар сиз менен байланышуу, консультация берүү жана буйрутмаларыңызды аткаруу үчүн гана колдонулат."
        },
        {
          h: "3. Маалыматтарды коргоо",
          p: "Биз сиздин жеке маалыматтарыңызды уруксатсыз кирүүдөн коргоо үчүн бардык зарыл болгон техникалык жана уюштуруучулук чараларды көрөбүз."
        },
        {
          h: "4. Үчүнчү тараптарга берүү",
          p: "Биз сиздин жеке маалыматтарыңызды үчүнчү тараптарга сатпайбыз жана бербейбиз, мыйзамда каралган учурлардан тышкары."
        }
      ]
    }
  };

  const t = content[locale as keyof typeof content] || content.ru;

  return (
    <main className="pt-32 pb-24 bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-primary-dark uppercase mb-4">
            {t.title}
          </h1>
          <p className="text-xs font-bold text-primary-base uppercase tracking-widest">
            {t.updated}
          </p>
        </div>

        <div className="prose prose-lg max-w-none">
          <p className="text-xl text-gray-600 leading-relaxed mb-12 font-medium">
            {t.intro}
          </p>

          <div className="space-y-12">
            {t.sections.map((section, idx) => (
              <section key={idx} className="space-y-4">
                <h2 className="text-xl font-black text-primary-dark uppercase tracking-tight">
                  {section.h}
                </h2>
                <p className="text-gray-500 leading-relaxed">
                  {section.p}
                </p>
              </section>
            ))}
          </div>
          
          <div className="mt-20 p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
            <p className="text-sm text-gray-500 italic">
              {locale === 'kg' 
                ? "Бул документ маалыматтык максатта гана түзүлгөн жана IPEQ Architecture компаниясынын купуялуулук принциптерин чагылдырат."
                : locale === 'en'
                ? "This document is for informational purposes only and reflects the privacy principles of IPEQ Architecture."
                : "Этот документ составлен исключительно в информационных целях и отражает принципы конфиденциальности IPEQ Architecture."
              }
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
