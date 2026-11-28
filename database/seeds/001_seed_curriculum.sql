-- OpenSmile BDS Curriculum & Mux Video Seed Data

INSERT INTO curriculum_stages (num, title, badge, sort_order) VALUES
  ('01', 'Foundations', 'FREE', 1),
  ('02', 'Preclinical Labs', 'PRO', 2),
  ('03', 'Pathology & Diagnostics', 'CLINICAL', 3),
  ('04', 'Restorative & Periodontics', 'CLINICAL', 4),
  ('05', 'Surgery & Orthodontics', 'ADVANCED', 5),
  ('06', 'Paediatric & Public Health', 'MASTERY', 6)
ON CONFLICT (num) DO UPDATE SET
  title = EXCLUDED.title,
  badge = EXCLUDED.badge,
  sort_order = EXCLUDED.sort_order;

INSERT INTO curriculum_subjects (id, stage_num, title, summary, topics) VALUES
  (1, '01', 'Dental Anatomy, Embryology & Oral Histology', 'Odontogenesis, permanent and deciduous tooth morphology, numbering systems, and oral tissue histology.', '["Development of teeth (odontogenesis)","Morphology of permanent teeth","Morphology of deciduous teeth","Tooth identification and numbering systems","Structure of enamel, dentin, cementum and pulp","Development of jaws and oral cavity","Salivary glands and oral mucosa","Temporomandibular joint (TMJ)"]'::jsonb),
  (2, '01', 'Dental Materials', 'Physical and chemical properties of impression materials, restorative resins, ceramics, and casting alloys.', '["Gypsum products","Impression materials","Dental waxes","Dental cements","Restorative materials","Dental amalgam","Composite resins","Acrylic resins","Dental ceramics","Casting alloys","Materials used in crowns, bridges and dentures"]'::jsonb),
  (3, '02', 'Preclinical Conservative Dentistry', 'Caries classification, cavity design principles, restorative techniques, and dental hand instrumentation.', '["Principles of cavity preparation","Classification of dental caries","Amalgam cavity preparation","Composite cavity preparation","Restorative techniques","Instrument identification","Dental hand instruments"]'::jsonb),
  (4, '02', 'Preclinical Prosthodontics', 'Foundational denture fabrication, casts, jaw relation recording, articulator mounting, and teeth setting.', '["Complete denture construction","Partial denture basics","Impression techniques","Dental casts","Jaw relations","Articulators","Teeth arrangement","Denture processing and finishing"]'::jsonb),
  (5, '03', 'Oral Pathology & Oral Microbiology', 'Histopathology and microbiology of dental caries, pulp/periapical lesions, oral cysts, and tumours.', '["Dental caries","Pulp diseases","Periapical diseases","Cysts of the oral cavity","Odontogenic tumours","Oral cancer","Oral precancerous lesions","Diseases of salivary glands","Developmental abnormalities of teeth","Oral microorganisms and infections"]'::jsonb),
  (6, '03', 'Oral Medicine & Radiology', 'Systematic oral diagnosis, potentially malignant disorders, intraoral/extraoral radiography, and CBCT.', '["Clinical examination of the oral cavity","Oral ulcers and lesions","White and red lesions","Oral potentially malignant disorders","Oral cancer diagnosis","Dental radiographic techniques","Intraoral and extraoral radiographs","Interpretation of dental X-rays","CBCT fundamentals"]'::jsonb),
  (7, '04', 'Conservative Dentistry & Endodontics', 'Endodontic root canal anatomy, pulp vitality diagnosis, instrumentation, obturation, and tooth restoration.', '["Diagnosis of dental caries","Cavity preparation","Direct and indirect restorations","Root canal anatomy","Pulp diagnosis","Root canal instrumentation","Root canal irrigation","Obturation techniques","Endodontic complications","Restoration of endodontically treated teeth"]'::jsonb),
  (8, '04', 'Prosthodontics', 'Removable and fixed prostheses, dental implants, occlusion principles, and maxillofacial rehabilitation.', '["Complete dentures","Removable partial dentures","Fixed partial dentures","Crowns and bridges","Dental implants","Impression procedures","Occlusion","Jaw relation records","Maxillofacial prosthetics"]'::jsonb),
  (9, '04', 'Periodontology', 'Gingival and periodontal health, calculus control, scaling and root planing, and periodontal surgery.', '["Anatomy of periodontium","Gingivitis","Periodontitis","Periodontal examination","Plaque and calculus","Scaling and root planing","Periodontal surgery","Gingival recession","Periodontal maintenance"]'::jsonb),
  (10, '05', 'Oral & Maxillofacial Surgery', 'Local anaesthesia, impacted tooth extractions, facial trauma management, jaw fractures, and surgical care.', '["Dental extractions","Impacted teeth","Local anaesthesia","Surgical instruments","Management of oral infections","Facial trauma","Fractures of jaws","Oral surgical procedures","Preoperative and postoperative care"]'::jsonb),
  (11, '05', 'Orthodontics', 'Craniofacial growth, malocclusion classification, cephalometrics, fixed/removable appliances, and retention.', '["Growth and development of jaws","Classification of malocclusion","Cephalometrics","Dental crowding","Orthodontic appliances","Fixed orthodontic treatment","Removable orthodontic appliances","Growth modification","Retention and relapse"]'::jsonb),
  (12, '06', 'Paediatric & Preventive Dentistry', 'Primary dentition care, childhood caries prevention, pulp therapy, sealants, and behaviour management.', '["Development of primary teeth","Dental caries in children","Pulp therapy in primary teeth","Fluoride therapy","Pit and fissure sealants","Space maintainers","Behaviour management","Preventive dentistry","Dental trauma in children"]'::jsonb),
  (13, '06', 'Public Health Dentistry', 'Dental epidemiology, community oral health surveys, fluoridation, dental indices, and school programmes.', '["Community oral health","Dental epidemiology","Oral health surveys","Dental health education","Fluoridation","Preventive dental programmes","Dental indices","School dental health programmes"]'::jsonb)
ON CONFLICT (id) DO UPDATE SET
  stage_num = EXCLUDED.stage_num,
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  topics = EXCLUDED.topics;

INSERT INTO mux_lesson_videos (lesson_key, unit_id, lesson_number, playback_id, title) VALUES
  ('1.1', 1, 1, '01grW1i5tW002DvtgyiGL01DWiWLJ8Wx4ElEqIyfPx1v1A', 'Development of teeth (odontogenesis)')
ON CONFLICT (lesson_key) DO UPDATE SET
  playback_id = EXCLUDED.playback_id,
  title = EXCLUDED.title;
