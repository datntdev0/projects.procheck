PC.data.artifacts = {
  'saigon-tms': { selected: null, items: [] },
  'viethealth': { selected: 'brd', items: [
    {
      id: 'meeting-notes', ph: 'initial', icon: 'mic', st: 'approved', title: 'Meeting notes – Kickoff & clinical workshop', src: ['kickoff-vtt', 'workshop-m4a', 'journey-map'], tasks: [],
      vers: [['AI', '2026-10-30', 'Generated from the kickoff transcript'], ['AI', '2026-11-05', 'Added the clinical workflow workshop'], ['ME', '2026-11-12', 'Confirmed action items with the client']],
      doc: { lead: '**Meetings:** 28 Oct 2026 (kickoff), 4 Nov 2026 (clinical workflow workshop)', sections: [
        ['Attendees', '- VietHealth Clinics: client sponsor, medical director, clinic operations lead', '- You (KMS)'],
        ['Key discussion points', 'Patients wait 25 minutes on average at the front desk; 30% of chronic-care patients skip follow-up visits.', '- Video consultations cover follow-up visits only; first visits stay in the clinic', '- Doctors need the full patient history from the HIS during the call', '- Prescriptions must be signed by the doctor; paper fallback until the legal scope is clear'],
        ['Decisions', '- Build a telemedicine platform for 12 clinics: booking, video visits, e-prescription, payments', '- Integrate with the existing HIS for patient records'],
        ['Action items', '- You: draft BRD v1 by 17 Nov', '- Clinic operations lead: share the HIS integration spec', '- Medical director: confirm the legal basis for e-prescription'],
      ] },
    },
    {
      id: 'discovery-report', ph: 'initial', icon: 'compass', st: 'approved', title: 'Discovery report', src: ['kickoff-vtt', 'workshop-m4a', 'journey-map', 'ops-overview', 'his-spec'], tasks: [],
      vers: [['AI', '2026-11-06', 'Synthesised from the kickoff, the clinical workshop and 3 client documents'], ['AI', '2026-11-13', 'Added the HIS spec conflict and Q-04']],
      doc: { lead: '**VietHealth Telemedicine** · Based on 2 meetings and 3 client documents · 14 findings', sections: [
        ['1. Summary', 'VietHealth wants patients to book, attend follow-up visits by video and receive prescriptions without travelling. The main drivers are front-desk waiting time and missed chronic-care follow-ups. Two topics are still unclear: the legal scope of e-prescription and the HIS integration.'],
        ['2. Sources', '| Source | Type | Date | Findings |', '|---|---|---|---|', '| Kickoff | Meeting | 28 Oct | 4 |', '| Clinical workflow workshop | Meeting | 4 Nov | 4 |', '| Operations overview.pdf | Process | 30 Oct | 2 |', '| Patient journey map.png | Image | 30 Oct | 2 |', '| HIS integration spec.pdf | Spec | 6 Nov | 2 |'],
        ['3. Findings by theme', '**Pain points**', '- Patients wait 25 minutes on average at the front desk *(F-05 · Clinical workflow workshop)*', '- 30% of chronic-care patients skip follow-up visits *(F-04 · Kickoff)*', '**Constraints**', '- Patient data stays in Vietnam, Decree 13/2023 *(F-02 · Kickoff)*', '- Prescriptions are signed by the doctor; paper fallback until the legal scope is clear *(F-08 · Clinical workflow workshop)*', '**Requirements**', '- Doctors see the full HIS patient history during the call *(F-07 · Clinical workflow workshop)*'],
        ['4. Conflicts', '- The kickoff says visit notes are written back to the HIS; the HIS spec only offers a read API *(F-12 · HIS integration spec.pdf)* → Q-04, open'],
        ['5. Open questions', '- Q-03 (blocking): is e-prescription legally valid for chronic-disease refills?', '- Q-04 (blocking): who owns the HIS integration and is a write API available?'],
        ['6. Requirement candidates', '- 9 findings read as requirements and feed BRD v1.'],
      ] },
    },
    {
      id: 'brd', ph: 'initial', icon: 'file-text', st: 'review', title: 'Business Requirements Doc', src: ['ops-overview', 'journey-map', 'his-spec', 'workshop-m4a'], tasks: [],
      vers: [['AI', '2026-11-17', 'Generated from meeting notes, HIS spec and operations overview']],
      comments: [{ at: 'issue and sign e-prescriptions', who: 'CX', t: 'Blocked by Q-03: the legal scope of e-prescription is unconfirmed. Keep it Must until the client answers?' }, { at: 'write consultation notes back to the HIS', who: 'ME', t: 'Depends on Q-04 (who owns the HIS integration). Do not freeze scope before this is answered.' }],
      doc: { lead: '**VietHealth Telemedicine** · Client: VietHealth Clinics · Version 1.0 · Status: In review', sections: [
        ['1. Executive summary', 'VietHealth Clinics wants a telemedicine platform so that patients can book appointments, attend follow-up consultations by video and receive prescriptions without travelling to one of its 12 clinics. The platform reduces front-desk waiting and the 30% no-show rate of chronic-care follow-ups.', 'Release 1 covers the 12 clinics in Ho Chi Minh City and about 250 consultations per day.', '> [!WARNING] Two open questions block the scope freeze: the legal scope of e-prescription (Q-03) and the ownership of the HIS integration (Q-04).'],
        ['2. Business objectives', '- Cut average front-desk waiting from 25 minutes to under 10 (BO-1)', '- Raise chronic-care follow-up attendance from 70% to 85% (BO-2)', '- Keep all patient data in Vietnam and comply with Decree 13/2023 (BO-3)'],
        ['3. Stakeholders', '| Role | Party | Responsibility |', '|---|---|---|', '| Executive sponsor | VietHealth Clinics | Budget and sign-off |', '| Medical director | VietHealth Clinics | Clinical workflow and prescription policy |', '| Clinic operations lead | VietHealth Clinics | Scheduling and front desk |', '| IT security & compliance lead | VietHealth Clinics | Hosting, access and audit |', '| Product owner | You (KMS) | Backlog and priorities |', ''],
        ['4. Functional requirements (excerpt, 22 in total)', '| ID | Requirement | Priority | Source |', '|---|---|---|---|', '| BRD-FR-01 | Patients register and choose one of the 12 clinics | Must | Kickoff |', '| BRD-FR-03 | Patients book, reschedule and cancel appointments with SMS reminders | Must | Journey map |', '| BRD-FR-06 | Doctors and patients join a one-to-one video consultation from the browser | Must | Workshop |', '| BRD-FR-09 | Doctors can write consultation notes back to the HIS | Should | HIS spec |', '| BRD-FR-11 | Doctors see the read-only patient history from the HIS during the call | Must | Workshop |', '| BRD-FR-14 | Doctors issue and sign e-prescriptions inside the platform | Must | Workshop |', '| BRD-FR-18 | Patients pay for consultations online | Should | Kickoff |', ''],
        ['5. Non-functional requirements (excerpt, 9 in total)', '| ID | Category | Requirement | Target |', '|---|---|---|---|', '| NFR-01 | Privacy | Patient data is stored only on Vietnam-region infrastructure | 100% |', '| NFR-02 | Availability | Video consultation uptime during clinic hours | 99.5% |', '| NFR-03 | Performance | p95 time to join a video consultation | < 5 s |', '| NFR-04 | Auditability | Every access to a medical record is logged and retained | 10 years |', ''],
        ['6. Open questions', '- Q-03 (blocking): is e-prescription legally valid for chronic-disease refills, and which drug categories are excluded?', '- Q-04 (blocking): who owns the HIS integration and is a write API available?', '- Q-05, Q-06, Q-07: doctor devices, photo upload and payment methods'],
      ] },
    },
    {
      id: 'scope', ph: 'initial', icon: 'target', st: 'draft', title: 'Scope Definition – Release 1', src: ['his-spec', 'workshop-m4a'], tasks: [],
      vers: [['AI', '2026-11-20', 'Generated from BRD v1 and the workshop notes']],
      doc: { lead: '**Release:** Release 1 (MVP) · **Linked:** BRD v1 · **Status:** Draft, 3 items undecided', sections: [
        ['In scope (so far)', '- Patient registration and clinic selection', '- Appointment booking with reminders', '- One-to-one video consultation for follow-up visits', '- Read-only patient history for doctors'],
        ['Undecided', '- E-prescription issued and signed inside the platform (waiting on Q-03)', '- Two-way HIS integration (waiting on Q-04)', '- Photo upload before a consultation (waiting on Q-06)'],
        ['Out of scope', '- Insurance claim processing', '- Pharmacy delivery logistics'],
      ] },
    },
  ] },
};
