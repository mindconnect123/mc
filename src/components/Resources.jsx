import React from "react";
import "./Resources.css";

function Resources({ summaryOnly }) {
  const resources = [
    { 
     category: "CLICK TO FEEL BETTER",
      links: [
        { name: "Trauma helpline", url: "https://findahelpline.com/countries/in/topics/trauma-ptsd" },
        { name: "For memory lapse", url: "https://www.thelivelovelaughfoundation.org/find-help/helplines" },
        { name: "Foe accident", url: "https://www.nivabupa.com/health-insurance-plans/get-quote.html?cid=S_Gen_Medical_Insurance&utm_campaign=Bing_Search_Generic_Mid_intent&utm_adgroup=Medical_Insurance&utm_term=accident%20policy%20premium&utm_source=bing&utm_medium=cpc&utm_campaign=Bing_Search_Generic_Mid_intent&utm_term=accident%20policy%20premium&utm_content=Medical_Insurance&ef_id=:G:s&s_kwcid=AL!7961!3!!b!!o!!accident%20policy%20premium&msclkid=84038f3af68b15f612c0e6265dbc552a" }
      ]
    },
    { 
     category: "Mental Health Help Lines",
      links: [
        { name: "National Suicide Prevention Lifeline", url: "https://findahelpline.com/countries/in/topics/suicidal-thoughts" },
        { name: "Crisis Text Line", url: "https://www.crisistextline.org/" },
        { name: "telemanas", url: "https://telemanas.mohfw.gov.in/home" }
      ]
    },
    {
      category: "Therapy Directories",
      links: [
        { name: "BetterHelp", url: "https://www.betterhelp.com" },
        { name: "Talkspace", url: "https://www.talkspace.com" },
        { name: "Psychology Today", url: "https://www.psychologytoday.com/us/therapists" }
      ]
    },
    {
      category: "Self-Help & Education",
      links: [
        { name: "AASRA", url: "http://www.aasra.info/" },
        { name: "Vandrevala Foundation", url: "https://www.vandrevalafoundation.com/" },
        { name: "Fortis Mental Health (Fortis Healthcare)", url: "https://www.fortishealthcare.com/specialities/mental-health-and-behavioural-sciences-63" }
      ]
    }
  ];

  if (summaryOnly) {
    // Show just categories and number of links as summary
    return (
      <div className="resources-summary">
        <h4>Helpful Resources & Guidance</h4>
        <ul>
          {resources.map((section, idx) => (
            <li key={idx}>
              <strong>{section.category}</strong> ({section.links.length} links)
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Full detailed resource list UI
  return (
    <div className="main-content">
      <h2>Helpful Resources & Guidance</h2>
      {resources.map((section, idx) => (
        <section key={idx} className="resource-section">
          <h3>{section.category}</h3>
          <ul>
            {section.links.map((link, i) => (
              <li key={i}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default Resources;
