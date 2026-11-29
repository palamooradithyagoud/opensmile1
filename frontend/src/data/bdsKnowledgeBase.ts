// BDS Curriculum and Clinical Knowledge Base for OpenSmile AI Mentor
// Generated from official BDS Topic Guidelines & OpenSmile Monorepo Syllabus

export interface BdsTopicGuide {
  id: string;
  topicNumber: number;
  title: string;
  subjectId: number;
  subjectTitle: string;
  stageNum: string;
  keywords: string[];
  filename: string;
  pages: number;
  content: string;
}

export interface BdsSubjectCurriculum {
  id: number;
  stageNum: string;
  stageTitle: string;
  title: string;
  summary: string;
  topics: string[];
  clinicalCorrelations: string[];
}

export const BDS_TOPIC_GUIDES: BdsTopicGuide[] = [
  {
    "id": "topic-1",
    "topicNumber": 1,
    "title": "Development of Teeth (Odontogenesis)",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "odontogenesis",
      "dental lamina",
      "bud stage",
      "cap stage",
      "bell stage",
      "apposition",
      "root formation",
      "hertwig",
      "amelogenesis",
      "dentinogenesis",
      "anodontia",
      "amelogenesis imperfecta",
      "dentinogenesis imperfecta"
    ],
    "filename": "01_Development_of_Teeth_Odontogenesis.pdf",
    "pages": 4,
    "content": "BDS FIRST-YEAR\nTOPIC 1\n1. Development of Teeth\n(Odontogenesis)\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nOdontogenesis is the biological process by which teeth arise from interactions between oral epithelium\nand underlying ectomesenchyme. It begins during early embryonic life and continues through crown\nformation, root formation and eruption. Understanding the sequence explains why disturbances at\ndifferent stages produce different dental anomalies.\nDental lamina Bud Cap Bell Apposition Root formation\nSchematic sequence — not to scale\n1.1 Embryological origin and initiation\nTooth development is initiated in the oral epithelium overlying neural-crest-derived ectomesenchyme.\nThe dental lamina is a horseshoe-shaped epithelial thickening in each developing jaw. It appears at\napproximately the sixth week of intrauterine development for the primary dentition.\nReciprocal epithelial–mesenchymal signalling controls where teeth form, how many develop and their\nshape. Developmental signalling pathways include WNT, BMP, FGF, SHH and EDA. These pathways are\ncoordinated; a disturbance can affect tooth number, size, shape or structure.\nEach primary tooth germ develops from three major components: enamel organ, dental papilla and\ndental follicle. These components have distinct tissue derivatives.\n1.2 Stages of tooth development\nBud stage: focal proliferation of dental lamina forms a rounded epithelial bud growing into\nectomesenchyme. The surrounding mesenchyme becomes condensed. The basic position and number\nof developing tooth germs are established.\nCap stage: unequal growth creates a cap-shaped enamel organ over the condensed dental papilla. The\ndental follicle surrounds the developing complex. The enamel organ, papilla and follicle together form\nthe tooth germ.\nBell stage: the enamel organ becomes bell-shaped. Morphodifferentiation establishes crown shape;\nhistodifferentiation produces specialised cells. The enamel organ has outer enamel epithelium, stellate\nreticulum, stratum intermedium and inner enamel epithelium. Inner enamel epithelial cells differentiate\ninto ameloblasts.\nApposition: odontoblasts differentiate at the periphery of the dental papilla and deposit predentin,\nwhich mineralises into dentin. Ameloblasts then secrete enamel matrix over the dentin. Dentin\nformation begins before enamel formation at the corresponding site.\nMaturation: enamel matrix undergoes mineral accumulation and removal of matrix proteins, producing\nhighly mineralised mature enamel. Dentin continues to mineralise. Enamel formation is completed\nbefore eruption.\n\nRoot formation: after crown formation, the cervical loop proliferates to form Hertwig’s epithelial root\nsheath (HERS). HERS guides root shape, length and number. It induces root dentin formation; after\nfragmentation, dental follicle cells contact root dentin and differentiate into cementoblasts.\n1.3 Derivatives of the tooth germ\nThe enamel organ forms enamel. The dental papilla forms dentin and dental pulp. The dental follicle\nforms cementum, periodontal ligament and alveolar bone. This is a high-yield embryology relationship\nbecause the tissue affected often points to the developmental component involved.\nRemnants of the dental lamina may persist as epithelial rests. HERS remnants may persist in the\nperiodontal ligament as epithelial rests of Malassez. These remnants are clinically relevant because\nthey may participate in odontogenic cyst formation under certain conditions.\n1.4 Eruption and exfoliation\nEruption is the movement of a developing tooth from its bony crypt into functional position in the oral\ncavity. It involves coordinated bone remodelling, periodontal ligament development, root formation and\nmovement of the tooth. Root growth is associated with eruption but is not the sole driving mechanism.\nPrimary teeth later exfoliate as their roots resorb, allowing their permanent successors to erupt.\nPhysiological root resorption is mediated by clastic cells and is coordinated with development of the\npermanent tooth.\n1.5 Developmental disturbances and clinical problems\nHypodontia / oligodontia / anodontia: absence of a small number, many, or all teeth respectively.\nCauses may include genetic factors, syndromes or local developmental disturbance. Consequences\ninclude spacing, altered occlusion, reduced chewing efficiency and aesthetic concerns. Management\nmay involve monitoring, orthodontic space management, prosthetic replacement or multidisciplinary\ncare.\nHyperdontia: extra teeth, commonly a mesiodens in the anterior maxilla. It may delay eruption, displace\nadjacent teeth, cause crowding or contribute to cyst formation. Assessment usually includes clinical\nexamination and radiographs; management may be observation or removal depending on position,\neffects and risk.\nAmelogenesis imperfecta: inherited defects of enamel quantity or quality. Teeth may be thin, pitted,\ndiscoloured, sensitive or prone to wear. Management focuses on protection, sensitivity control,\npreventive care and restorations appropriate to age and severity.\nDentinogenesis imperfecta: inherited dentin defect; teeth may appear opalescent and undergo rapid\nwear or fracture. Management aims to protect remaining tooth structure and restore function and\nappearance.\nDens invaginatus / dens evaginatus: developmental shape variations. Invagination can create a\nplaque-retentive pathway and early pulpal involvement; an accessory cusp in evaginatus may fracture\nor interfere with occlusion. Preventive sealing, radiographic assessment and restorative/endodontic\ntreatment may be required according to anatomy and pulpal status.\nRoot development disturbance: trauma or infection affecting a developing tooth can alter root length,\nshape or continued development. The clinician assesses vitality, root maturity and periapical status\nbefore choosing conservative, endodontic or restorative management.\n1.6 Clinical reasoning and prevention\nDuring history-taking, establish whether the abnormality is isolated or affects multiple teeth, whether it\nis symmetrical, and whether there is a family or syndromic history. Examine eruption sequence, tooth\nnumber, crown shape, enamel quality and occlusion. Radiographs are selected according to the clinical\nquestion and radiation-protection principles.\n\nPrevention cannot reverse a genetic developmental anomaly, but early dental assessment can reduce\nsecondary caries, wear, sensitivity and space problems. Children with suspected developmental\nanomalies benefit from timely referral to paediatric dentistry, orthodontics, oral radiology or genetics\nwhen indicated.\nExam-focused recall\nDental lamina → bud → cap → bell → apposition/maturation → root formation. Enamel organ forms\nenamel; papilla forms dentin and pulp; follicle forms cementum, periodontal ligament and alveolar\nbone.\nClinical safety note\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  },
  {
    "id": "topic-2",
    "topicNumber": 2,
    "title": "Morphology of Permanent Teeth",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "permanent teeth",
      "incisors",
      "canines",
      "premolars",
      "molars",
      "cusp of carabelli",
      "cingulum",
      "marginal ridges",
      "mamelons",
      "oblique ridge",
      "occlusal anatomy",
      "fossa",
      "groove"
    ],
    "filename": "02_Morphology_of_Permanent_Teeth.pdf",
    "pages": 4,
    "content": "BDS FIRST-YEAR\nTOPIC 2\n2. Morphology of Permanent\nTeeth\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nPermanent tooth morphology describes the external and internal form of adult teeth. Shape is closely\nrelated to function: incisors cut, canines guide and tear, premolars assist crushing, and molars grind.\nAccurate morphology is essential for identification, carving, restoration, occlusion and interpreting\nradiographs.\nIncisors\nCut\nCanine\nTear\nPremolars\nCrush\nMolars\nGrind\n2.1 Permanent dentition overview\nThe complete permanent dentition normally contains 32 teeth: 8 incisors, 4 canines, 8 premolars and\n12 molars. Each quadrant contains two incisors, one canine, two premolars and three molars. Third\nmolars may be absent, unerupted or impacted in many individuals.\nEach tooth has a crown, cervical region and root. Anatomical crown is covered by enamel; anatomical\nroot is covered by cementum. The cemento-enamel junction (CEJ) marks their meeting point. The\nclinical crown is the portion visible in the mouth and can differ from the anatomical crown.\n2.2 General anatomical terms\nSurfaces: mesial faces the midline; distal is away from the midline; facial includes labial (anterior teeth)\nand buccal (posterior teeth); lingual faces the tongue; palatal is used for the maxillary lingual surface;\nocclusal is the chewing surface of posterior teeth; incisal is the cutting edge of anterior teeth.\nLandmarks: cusp is a pointed elevation; ridge is a linear elevation; fossa is a depression; groove is a\nlinear depression; pit is a pinpoint depression; cingulum is a cervical prominence on the lingual surface\nof anterior teeth; marginal ridges border occlusal surfaces or the lingual surfaces of anterior teeth.\nTooth morphology is described using crown outline, root number and curvature, cusp number, ridges,\ngrooves, contacts, height of contour and pulp-chamber anatomy.\n2.3 Incisors\nIncisors are single-rooted anterior teeth with an incisal edge. Their primary function is incision of food.\nMaxillary incisors are generally larger than mandibular incisors. The maxillary central incisor has a\nbroad crown; the lateral incisor is smaller and more variable. Mandibular incisors are comparatively\nnarrow mesiodistally.\nClinical relevance: incisal wear may reflect function, parafunction or erosion; fractures can expose\ndentin or pulp. Restoration must reproduce incisal guidance, proximal contacts and appearance without\ncreating traumatic occlusion.\n2.4 Canines\n\nCanines have a single prominent cusp and a strong root. They are adapted for tearing and contribute to\narch form and guidance during lateral mandibular movement. The maxillary canine commonly has the\nlongest root among teeth. The cusp tip, labial ridge and prominent lingual anatomy are useful\nidentification features.\nClinical relevance: ectopic or impacted maxillary canines can displace adjacent roots or remain\nunerupted. Early assessment of eruption path and radiographic localisation can guide observation,\ninterceptive measures or orthodontic-surgical management.\n2.5 Premolars\nPremolars are transitional teeth between canines and molars. Most have buccal and lingual/palatal\ncusps, but cusp size and function vary. Maxillary first premolars often have two roots or root canals,\nalthough variation is common. The mandibular first premolar typically has a dominant buccal cusp and\na small, less functional lingual cusp.\nClinical relevance: grooves and pits may retain plaque; occlusal caries can develop in fissures. Root and\ncanal variation is important during endodontic treatment. Atypical anatomy should be anticipated\nrather than assumed absent.\n2.6 Molars\nMolars have broad occlusal tables with multiple cusps and roots designed for grinding. The maxillary\nfirst molar commonly has four major cusps, may show a cusp of Carabelli on the mesiolingual cusp, and\nusually has three roots: mesiobuccal, distobuccal and palatal.\nThe mandibular first molar commonly has five cusps and two roots (mesial and distal). It is usually the\nfirst permanent tooth to erupt, around six years of age. Because it erupts behind the second primary\nmolar, caregivers may mistake it for a primary tooth.\nRoot number and canal configuration are variable. The maxillary mesiobuccal root may contain a\nsecond canal; mandibular molars may show additional canals or root variations. Clinical treatment\nrequires radiographic and anatomical assessment.\n2.7 Common problems and management principles\nDental caries: plaque biofilm bacteria ferment dietary sugars and generate acids that demineralise\nenamel and dentin. Prevention includes fluoride exposure, effective brushing, dietary sugar-frequency\nreduction and fissure sealants for suitable teeth. Treatment depends on lesion activity and depth,\nranging from non-operative remineralisation strategies to restoration or pulp therapy.\nImpaction and ectopic eruption: insufficient space, abnormal path or obstruction can prevent eruption.\nAssessment includes clinical examination and appropriate imaging; management may include\nmonitoring, space creation, surgical exposure or extraction based on the case.\nAttrition, abrasion and erosion: tooth wear can arise from tooth-to-tooth contact, mechanical habits or\nchemical acid exposure. Identify the cause, control risk factors, assess sensitivity and pulpal status, and\nrestore only when clinically indicated.\nFracture: management depends on whether enamel, dentin, pulp or root is involved. Protect exposed\ndentin, assess pulp and root, and arrange prompt dental care. Traumatic injuries require time-sensitive\nprofessional assessment.\nExam-focused recall\nPermanent dentition: 32 teeth (8 incisors, 4 canines, 8 premolars, 12 molars). Maxillary first molar\nusually has three roots; mandibular first molar usually has two roots and five cusps.\nClinical safety note\n\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  },
  {
    "id": "topic-3",
    "topicNumber": 3,
    "title": "Morphology of Deciduous Teeth",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "deciduous teeth",
      "primary dentition",
      "milk teeth",
      "cervical constriction",
      "pulp horns",
      "thin enamel",
      "resorption",
      "space maintainer",
      "early childhood caries",
      "pulpotomy",
      "pulpectomy"
    ],
    "filename": "03_Morphology_of_Deciduous_Teeth.pdf",
    "pages": 3,
    "content": "BDS FIRST-YEAR\nTOPIC 3\n3. Morphology of Deciduous\nTeeth\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nPrimary (deciduous) teeth support chewing, speech, appearance and maintenance of arch space during\nchildhood. They also guide eruption of permanent successors. Their anatomy differs from permanent\nteeth, and these differences influence diagnosis, cavity preparation, pulp treatment and extraction.\nEnamel — outer crown covering\nDentin — bulk of tooth\nPulp — vessels, nerves, cells\nCementum — covers root surface\nSimplified cross-section\n3.1 Number and eruption sequence\nThe primary dentition contains 20 teeth: 8 incisors, 4 canines and 8 molars. There are no primary\npremolars. Each quadrant contains two incisors, one canine and two molars.\nPrimary tooth eruption commonly begins around six months, often with mandibular central incisors. The\nfull primary dentition is usually present by approximately 2.5–3 years, although normal variation occurs.\nEruption timing should be interpreted as a range, not a rigid deadline.\nThe mixed dentition period is commonly around 6–12 years. Primary teeth exfoliate while permanent\nincisors, canines and premolars replace them; permanent first and second molars erupt posteriorly\nwithout replacing primary teeth.\n3.2 Morphological features\nPrimary teeth are generally smaller and appear whiter than permanent teeth. Their crowns are more\nbulbous, with pronounced cervical constriction and a prominent cervical ridge, especially on primary\nmolars.\nEnamel and dentin are thinner. The pulp chamber is relatively large, and pulp horns are high and close\nto the external surface. Therefore, caries can reach the pulp more rapidly than in a comparable\npermanent tooth.\nPrimary molar roots are long, slender and widely divergent. The divergence creates space for the\ndeveloping premolar successor between the roots. Physiological root resorption occurs before\nexfoliation.\n3.3 Primary molar identification\nThe first primary molar is morphologically distinctive and does not closely resemble a permanent molar.\nThe second primary molar resembles the permanent first molar of the same arch. This resemblance can\nhelp with identification but should not replace careful assessment of size, eruption stage and position.\nPrimary molar occlusal anatomy and root morphology are important when planning restorative or pulp\ntreatment. The thin hard-tissue shell and large pulp chamber require conservative preparation.\n3.4 Clinical problems in primary dentition\n\nEarly childhood caries: caries in young children can progress quickly because enamel and dentin are\nthin. Risk factors include frequent sugar exposure, bedtime bottles containing fermentable\ncarbohydrate, inadequate brushing and insufficient fluoride. Prevention includes caregiver-supported\nbrushing with age-appropriate fluoride toothpaste, dietary counselling and regular dental review.\nPulpitis and pulpal infection: deep caries can cause pulpal inflammation or necrosis. Symptoms may\ninclude pain, swelling, fistula or altered behaviour. Treatment options include vital pulp therapy,\nnon-vital pulp treatment or extraction depending on diagnosis, restorability, root resorption and\nsuccessor development.\nPremature loss: early extraction or loss of a primary tooth can cause space loss and malocclusion. A\nspace maintainer may be considered after evaluating tooth, arch, successor development, occlusion,\ncooperation and oral hygiene.\nDelayed exfoliation or eruption: may reflect retained roots, ectopic successor, supernumerary tooth,\nankylosis or systemic factors. Clinical and radiographic evaluation identifies the cause; management is\ncause-specific.\nDental trauma: intrusion, avulsion or fracture of primary teeth can affect the developing permanent\nsuccessor. Management differs from permanent-tooth trauma; urgent professional assessment is\nneeded and primary teeth are not replanted after avulsion.\n3.5 Primary versus permanent teeth\nPrimary teeth have thinner enamel and dentin, proportionally larger pulp chambers, more cervical\nconstriction, more flared roots and a lighter colour. Permanent teeth are generally larger, with thicker\nhard tissues and different root and crown proportions.\nDo not assume that a primary tooth is unimportant because it will be replaced. Untreated infection can\ncause pain, swelling, damage to the permanent successor and effects on nutrition, sleep and school\nattendance.\nExam-focused recall\nPrimary dentition: 20 teeth and no premolars. Thin enamel/dentin, large pulp chamber, cervical\nconstriction and flared molar roots are key features.\nClinical safety note\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  },
  {
    "id": "topic-4",
    "topicNumber": 4,
    "title": "Tooth Identification and Numbering Systems",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "numbering systems",
      "fdi system",
      "universal system",
      "palmer notation",
      "two digit system",
      "quadrant",
      "iso 3950",
      "ada numbering",
      "arch quadrant",
      "tooth identification"
    ],
    "filename": "04_Tooth_Identification_and_Numbering_Systems.pdf",
    "pages": 3,
    "content": "BDS FIRST-YEAR\nTOPIC 4\n4. Tooth Identification and\nNumbering Systems\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nTooth notation is a standardised language used in clinical records, referrals, radiographs, treatment\nplans and research. A correct notation system prevents wrong-site treatment and makes\ncommunication unambiguous. Always identify the system being used before interpreting a number or\nsymbol.\n1 — Upper right\t2 — Upper left\t3 — Lower left\t4 — Lower right\nPermanent quadrants: 1–4 | Primary quadrants: 5–8\n4.1 Orientation and quadrant concept\nQuadrants are described from the patient's perspective, not the observer's. The four permanent\nquadrants are maxillary right, maxillary left, mandibular left and mandibular right. Primary dentition\nuses a separate quadrant series in the FDI system.\nPosition numbers are counted from the midline posteriorly. In permanent dentition, 1 is central incisor\nand 8 is third molar. In primary dentition, positions 1–5 run from central incisor to second molar.\n4.2 FDI two-digit system\nThe first digit identifies the quadrant and dentition; the second digit identifies the tooth's position from\nthe midline. Permanent quadrants are 1 (upper right), 2 (upper left), 3 (lower left), 4 (lower right).\nPrimary quadrants are 5, 6, 7 and 8 in the same sequence.\nExamples: 16 = permanent maxillary right first molar; 36 = permanent mandibular left first molar; 51 =\nprimary maxillary right central incisor; 75 = primary mandibular left second molar.\nFDI is widely used internationally. The digits are read separately (one-six), not as the number sixteen.\n4.3 Universal numbering system\nPermanent teeth are numbered 1–32. Number 1 is the maxillary right third molar; numbering continues\nacross the maxillary arch to number 16 at the maxillary left third molar, then continues at number 17\non the mandibular left third molar and ends at number 32 on the mandibular right third molar.\nPrimary teeth are designated A–T, beginning at the maxillary right second molar, moving across the\nupper arch and then around the lower arch to the mandibular right second molar.\nExamples: maxillary right first molar = #3; mandibular left first molar = #19.\n4.4 Palmer notation\nPalmer notation uses a quadrant bracket symbol and a number 1–8 for permanent teeth, counted from\nthe midline. Primary teeth use letters A–E. The bracket orientation indicates the quadrant. In plain text,\nthe bracket may be difficult to reproduce, so diagrams or specialist notation fonts are useful.\n\nThe maxillary right first molar is represented by 6 in the upper-right Palmer bracket. The same tooth is\nFDI 16 and Universal #3.\n4.5 Common errors and safety checks\nCommon errors include confusing patient right with observer right, treating FDI 16 as a Universal\nnumber, forgetting that primary FDI quadrants begin at 5, and omitting the quadrant bracket in Palmer\nnotation.\nBefore treatment, confirm patient identity, tooth name, tooth number, arch and side against the clinical\nchart and radiograph. Read back the intended tooth with the patient/team where appropriate. In\ndocumentation, write the system or use a standard clinic-wide convention.\n4.6 Quick comparison\nFDI: two digits; first digit quadrant, second digit tooth position. Universal: permanent 1–32 and primary\nA–T. Palmer: quadrant bracket plus position number or primary letter. The same tooth has different\nlabels in each system.\nExam-focused recall\nFDI 16 = Universal #3 = upper-right 6 in Palmer notation. Always identify the numbering system and\npatient-side orientation.\nClinical safety note\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  },
  {
    "id": "topic-5",
    "topicNumber": 5,
    "title": "Structure of Enamel, Dentin, Cementum and Pulp",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "enamel",
      "dentin",
      "cementum",
      "pulp",
      "hydroxyapatite",
      "enamel rods",
      "dentinal tubules",
      "odontoblast",
      "cell free zone of weil",
      "hunter schreger bands",
      "striae of retzius",
      "ameloblast",
      "reparative dentin",
      "pulp stones"
    ],
    "filename": "05_Enamel_Dentin_Cementum_and_Pulp.pdf",
    "pages": 4,
    "content": "BDS FIRST-YEAR\nTOPIC 5\n5. Structure of Enamel, Dentin,\nCementum and Pulp\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nThe tooth is a composite organ made of three mineralised tissues and one soft connective tissue.\nEnamel protects the crown, dentin forms the bulk of the tooth, cementum covers the root and anchors\nperiodontal ligament fibres, and pulp provides formative, nutritive, sensory and defensive functions.\nEnamel — outer crown covering\nDentin — bulk of tooth\nPulp — vessels, nerves, cells\nCementum — covers root surface\nSimplified cross-section\n5.1 Enamel\nEnamel is the hardest and most highly mineralised tissue in the human body. Mature enamel is\napproximately 96% mineral by weight, mainly carbonated hydroxyapatite, with a small organic and\nwater component. It is produced by ameloblasts during tooth development.\nMature enamel is acellular and has no blood vessels or nerves. Once ameloblasts are lost after eruption,\nenamel cannot regenerate biologically. Early non-cavitated mineral loss may be arrested or partly\nremineralised, but a cavitated defect does not regrow as normal enamel.\nEnamel rods (prisms) are the basic structural units. Rod orientation and interrod enamel contribute to\nmechanical properties. Histological features include Hunter–Schreger bands, enamel tufts, lamellae and\nspindles. The dentino-enamel junction (DEJ) is the interface between enamel and dentin and helps resist\ncrack propagation.\n5.2 Dentin\nDentin forms the main bulk of the tooth and is less mineralised than enamel (approximately 70%\nmineral by weight). It surrounds the pulp and is produced by odontoblasts whose cell bodies line the\npulp periphery; odontoblastic processes extend into dentinal tubules.\nDentinal tubules run from the pulp toward the DEJ or cementodentinal junction. Tubule density and\ndiameter generally increase toward the pulp. Dentin is therefore permeable and can transmit stimuli.\nThe hydrodynamic theory proposes that movement of fluid within dentinal tubules activates pulpal\nnerve endings, explaining many forms of dentin hypersensitivity.\nPrimary dentin forms during initial tooth development. Secondary dentin is deposited slowly after root\ncompletion throughout life. Tertiary dentin forms locally in response to irritation or injury; it may be\nreactionary (surviving odontoblasts) or reparative (new odontoblast-like cells).\nDentin is classified histologically into mantle dentin, circumpulpal dentin, intertubular dentin and\nperitubular dentin. Predentin is the unmineralised organic matrix adjacent to odontoblasts.\n5.3 Cementum\nCementum is a mineralised connective tissue covering the anatomical root. It is generally thinner near\nthe cervical region and thicker toward the apex and furcation. Cementum provides attachment for\nperiodontal ligament fibres and can continue to be deposited during life.\n\nAcellular extrinsic fibre cementum is prominent in cervical and middle root regions and is important for\nattachment. Cellular cementum is more common apically and in furcation areas and participates in\nadaptation and repair. Sharpey's fibres are embedded ends of periodontal ligament collagen bundles\nwithin cementum and alveolar bone.\nCementum is not normally remodelled as rapidly as alveolar bone. Excessive cementum deposition can\nproduce hypercementosis; loss or damage of cementum can compromise attachment.\n5.4 Dental pulp\nThe pulp is loose specialised connective tissue within the pulp chamber and root canals. It contains\nblood vessels, nerves, fibroblasts, odontoblasts, immune cells and extracellular matrix. The apical\nforamen provides the principal route for neurovascular supply.\nFour classical functions are formative (dentin formation), nutritive (supporting dentin and pulp cells),\nsensory (pain perception) and defensive (inflammatory and immune response, tertiary dentin\nformation). Pulp has limited capacity to tolerate sustained inflammation because it is enclosed by rigid\ndentin.\nHistological zones commonly described from the periphery inward are odontoblast layer, cell-free zone\nof Weil, cell-rich zone and pulp core. These zones are most evident in coronal pulp.\n5.5 Clinical problems and management\nEnamel demineralisation and caries: acid produced by plaque bacteria dissolves mineral. Initial\nwhite-spot lesions may be managed non-operatively when non-cavitated and suitable for monitoring,\nusing fluoride, plaque control and dietary change. Cavitation or deeper disease may require restorative\ntreatment.\nEnamel developmental defects: hypoplasia is a quantitative deficiency in enamel; hypomineralisation is\na qualitative defect. Teeth may be sensitive, discoloured or prone to breakdown. Management includes\nrisk reduction, desensitisation, remineralisation where appropriate, sealants and restorations.\nDentin hypersensitivity: short sharp pain from exposed dentin in response to cold, touch, air or osmotic\nstimuli. Exclude caries, cracked tooth, pulpitis and periodontal causes. Management includes correcting\nthe cause of exposure, desensitising toothpaste or professional agents and restorative coverage when\nindicated.\nPulpitis: inflammation may be reversible or irreversible depending on severity and clinical findings.\nDiagnosis uses history, sensibility tests, percussion, examination and radiographs. Treatment ranges\nfrom removing the irritant and sealing/restoring the tooth to vital pulp therapy or root canal treatment;\nextraction may be considered when the tooth is not restorable.\nApical periodontitis / abscess: pulpal infection can extend through the apical foramen to periapical\ntissues, causing tenderness, swelling or systemic symptoms. Urgent dental assessment is required.\nDefinitive treatment addresses the source, commonly by endodontic treatment or extraction; antibiotics\nare not a substitute for source control and are reserved for selected situations.\nPeriodontal attachment loss: inflammation can damage periodontal ligament and supporting bone.\nPlaque control, professional periodontal assessment and cause-directed periodontal therapy are central\nto management.\n5.6 High-yield comparison\nEnamel: hardest, acellular, crown covering, cannot regenerate. Dentin: bulk of tooth, tubules, vital\nrelationship with pulp. Cementum: root covering, attachment tissue. Pulp: vascular and innervated soft\ntissue with formative, nutritive, sensory and defensive roles.\nExam-focused recall\n\nEnamel protects; dentin forms bulk and contains tubules; cementum anchors periodontal fibres; pulp is\nvascular, innervated and defensive.\nClinical safety note\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  },
  {
    "id": "topic-6",
    "topicNumber": 6,
    "title": "Development of Jaws and Oral Cavity",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "maxilla development",
      "mandible development",
      "meckel cartilage",
      "palatogenesis",
      "cleft lip",
      "cleft palate",
      "branchial arches",
      "first pharyngeal arch",
      "stomodeum",
      "secondary palate"
    ],
    "filename": "06_Development_of_Jaws_and_Oral_Cavity.pdf",
    "pages": 4,
    "content": "BDS FIRST-YEAR\nTOPIC 6\n6. Development of Jaws and Oral\nCavity\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nThe face, jaws, palate, tongue and oral cavity develop through coordinated growth and fusion of\nembryonic prominences and pharyngeal arch derivatives. Developmental timing is clinically important\nbecause a failure of growth, migration, elevation or fusion can produce congenital craniofacial\nanomalies.\nMaxillary shelf L Maxillary shelf R\nFused secondary palate\nFailure of fusion can produce a cleft palate\n6.1 Stomodeum and facial prominences\nThe stomodeum is the primitive mouth depression, visible early in embryonic development. It is initially\nseparated from the foregut by the oropharyngeal membrane, which later breaks down to establish\ncommunication.\nFive facial prominences surround the developing stomodeum: one frontonasal prominence, paired\nmaxillary prominences and paired mandibular prominences. The maxillary and mandibular prominences\nare associated with the first pharyngeal arch.\nThe maxillary prominences contribute to upper cheek and lateral upper lip regions. The mandibular\nprominences merge in the midline to form the lower jaw and lower lip. Nasal placodes and nasal\nprocesses develop from the frontonasal region.\n6.2 Formation of the upper lip and nose\nMedial nasal processes merge with each other to form the intermaxillary segment, which contributes to\nthe philtrum of the upper lip, premaxillary region and primary palate. Maxillary prominences merge with\nthe medial nasal processes to complete the upper lip.\nFailure of appropriate merging between the maxillary prominence and medial nasal process can\nproduce cleft lip, which may be unilateral or bilateral. Cleft lip and cleft palate are related but\ndevelopmentally distinct; either can occur alone or together.\n6.3 Palate development\nThe primary palate develops from the intermaxillary segment. The secondary palate develops from\npaired lateral palatal shelves arising from the maxillary prominences. Initially the shelves lie vertically\nbeside the tongue; they elevate to a horizontal position, contact each other and fuse in the midline.\nThe palatal shelves fuse with each other, the primary palate anteriorly and the nasal septum superiorly.\nThe secondary palate forms most of the hard palate and the soft palate. Development occurs during\nearly gestation, with commonly taught timing around weeks 8–12; precise timing varies by\nembryological reference and developmental event.\nFailure of shelf growth, elevation, contact or fusion may result in cleft palate. A cleft can affect feeding,\nswallowing, speech, hearing, dental development and maxillary growth. Management is\n\nmultidisciplinary and may include feeding support, surgical repair, speech and hearing care,\northodontics and long-term dental follow-up.\n6.4 Mandibular development\nThe mandible develops mainly by intramembranous ossification in mesenchyme lateral to Meckel's\ncartilage. Meckel's cartilage acts as an important first-arch developmental guide but does not simply\nbecome the entire mandible. Secondary cartilages contribute to parts of mandibular development,\nincluding the condylar region.\nDisorders of mandibular growth can produce micrognathia, asymmetry or altered occlusion.\nAssessment considers airway, feeding, growth, occlusion and associated syndromes. Management\nranges from observation and orthodontic/orthopaedic care to specialist surgery depending on severity\nand function.\n6.5 Tongue development\nThe anterior two-thirds of the tongue develops primarily from the first pharyngeal arch swellings. The\nposterior one-third develops mainly from the third arch; the most posterior epiglottic region is\nassociated with the fourth arch. Tongue muscles arise from occipital somites and are supplied mainly by\nthe hypoglossal nerve (CN XII), except palatoglossus.\nThe sulcus terminalis marks the junction between anterior and posterior parts. The foramen cecum is a\ndevelopmental landmark at the apex of the sulcus terminalis and relates to the origin of the\nthyroglossal duct.\nDevelopmental problems include ankyloglossia (restricted tongue movement due to a short or\nrestrictive lingual frenulum), bifid tongue and ectopic thyroid tissue along the thyroglossal tract. Clinical\nsignificance depends on feeding, speech, swallowing, airway or other functional effects.\n6.6 Developmental abnormalities and management principles\nCleft lip and palate: caused by failure of fusion of facial processes or palatal shelves. Consequences\ninclude feeding difficulty, nasal regurgitation, speech problems, otitis media, dental anomalies and\nmaxillary growth disturbance. Management is team-based and staged; it may involve\nplastic/maxillofacial surgery, paediatrics, ENT, speech therapy, orthodontics and dentistry.\nMicrognathia: a small mandible may contribute to airway obstruction, especially when associated with\nglossoptosis. Assessment prioritises breathing and feeding; treatment is individualised by a craniofacial\nteam.\nThyroglossal duct cyst: a persistent remnant along the thyroid descent pathway may present as a\nmidline neck mass that often moves with swallowing or tongue protrusion. Clinical assessment and\nimaging are used; definitive management is specialist surgical evaluation.\nOther craniofacial syndromes: facial anomalies can be part of broader genetic conditions. A complete\nassessment should look for associated airway, hearing, cardiac, ocular and developmental issues rather\nthan treating the oral finding in isolation.\n6.7 Clinical importance\nEmbryology helps explain the location and pattern of congenital defects. The site of a cleft can indicate\nwhich prominences failed to merge. The timing of an insult helps explain whether the affected structure\nis a tooth germ, palate, lip, jaw or tongue. Dental professionals contribute to long-term surveillance of\neruption, tooth shape, caries risk, occlusion and oral function.\nExam-focused recall\nFive facial prominences surround the stomodeum. Primary palate arises from the intermaxillary\nsegment; secondary palate from paired palatal shelves.\n\nClinical safety note\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  },
  {
    "id": "topic-7",
    "topicNumber": 7,
    "title": "Salivary Glands and Oral Mucosa",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "salivary glands",
      "parotid",
      "submandibular",
      "sublingual",
      "stensens duct",
      "whartons duct",
      "serous acini",
      "mucous acini",
      "oral mucosa",
      "masticatory mucosa",
      "lining mucosa",
      "specialized mucosa",
      "keratinized",
      "papillae"
    ],
    "filename": "07_Salivary_Glands_and_Oral_Mucosa.pdf",
    "pages": 4,
    "content": "BDS FIRST-YEAR\nTOPIC 7\n7. Salivary Glands and Oral\nMucosa\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nSalivary glands maintain oral health through secretion of saliva, while oral mucosa protects underlying\ntissues and supports sensation, lubrication and specialised functions. Their anatomy and histology\nexplain common problems such as dry mouth, duct obstruction, gland infection, mucosal ulceration and\nperiodontal attachment disorders.\nParotid Submandibular Sublingual\nStensen duct Wharton duct Small ducts\n7.1 Major and minor salivary glands\nThere are three paired major salivary glands: parotid, submandibular and sublingual. Hundreds of minor\nglands are distributed in the lips, cheeks, palate, tongue and other oral sites. Saliva is produced by\nsecretory acini and delivered through a branching duct system.\nParotid: the largest major gland; predominantly serous. Stensen's duct crosses the masseter, turns\nmedially through the buccinator and opens into the buccal vestibule opposite the maxillary second\nmolar.\nSubmandibular: mixed gland, usually predominantly serous. Wharton's duct runs forward in the floor of\nthe mouth and opens at the sublingual caruncle beside the lingual frenulum.\nSublingual: mixed gland, predominantly mucous. It drains through multiple small ducts, commonly\nalong the sublingual fold; a larger duct may join the submandibular duct.\n7.2 Histology and secretion\nSerous acini produce watery, protein- and enzyme-rich secretion. Mucous acini produce viscous\nmucin-rich secretion. Mixed glands contain both types. Myoepithelial cells lie between secretory/ductal\ncells and basement membrane; their contraction helps expel secretion.\nSaliva passes through intercalated ducts, striated ducts and larger excretory ducts. Ductal cells modify\nelectrolyte composition. Autonomic innervation regulates secretion: parasympathetic activity generally\npromotes abundant watery saliva, while sympathetic activity can influence protein-rich secretion and\nperceived dryness.\nSaliva is approximately 99% water. It contains electrolytes, mucins, enzymes such as amylase,\nantimicrobial proteins and immunoglobulins. Functions include lubrication, bolus formation, swallowing,\nspeech, buffering acids, antimicrobial defence, taste and remineralisation.\n7.3 Oral mucosa: components and types\nOral mucosa consists of surface epithelium and underlying connective tissue called lamina propria. A\nsubmucosa may be present depending on the region. The epithelium is stratified squamous; it may be\nkeratinised, parakeratinised or non-keratinised.\n\nMasticatory mucosa: attached gingiva and hard palate. It is generally keratinised or parakeratinised and\nadapted to withstand friction and compressive forces.\nLining mucosa: lips, cheeks, alveolar mucosa, floor of mouth, ventral tongue and soft palate. It is\ngenerally non-keratinised, flexible and mobile.\nSpecialised mucosa: dorsal tongue, containing papillae and taste buds in selected papillae.\n7.4 Epithelial layers and junctional epithelium\nKeratinised oral epithelium is classically described as basal, spinous, granular and keratinised layers.\nNon-keratinised epithelium is described as basal, intermediate and superficial layers. Regional\nvariations occur.\nThe junctional epithelium attaches gingiva to the tooth surface and forms an epithelial seal around the\ntooth. It has a relatively permeable barrier and is important in periodontal health. Plaque accumulation\nat the gingival margin can trigger inflammation and, if persistent in susceptible individuals, periodontal\nbreakdown.\n7.5 Tongue papillae\nFiliform: numerous, slender and mechanical; generally lack taste buds. Fungiform: mushroom-shaped,\nscattered especially near the tip and margins; may contain taste buds. Circumvallate: large papillae\narranged in a V-shaped row anterior to the sulcus terminalis; taste buds occur on their lateral walls and\nthey are associated with von Ebner serous glands. Foliate: folds on posterolateral tongue; taste buds\nmay be present, more prominent in some age groups.\nTaste buds are specialised sensory structures containing taste receptor cells, supporting cells and basal\ncells. Taste sensation involves cranial nerves VII, IX and X according to region.\n7.6 Common salivary and mucosal disorders\nXerostomia / hyposalivation: xerostomia is the subjective feeling of dry mouth; hyposalivation is\nobjectively reduced salivary flow. Causes include medications, dehydration, Sjögren disease,\nradiotherapy and systemic illness. Effects include caries risk, candidiasis, difficulty chewing/swallowing,\naltered taste and mucosal soreness. Management includes identifying the cause, medication review\nwith the prescriber, hydration, saliva substitutes or stimulants when appropriate, fluoride prevention\nand close dental review.\nSialolithiasis: a salivary duct stone can obstruct flow, causing meal-related pain and swelling, commonly\nin the submandibular system. Diagnosis may involve examination and imaging such as ultrasound.\nTreatment depends on size and site and may include hydration, massage, sialogogues, duct procedures\nor specialist removal.\nSialadenitis: inflammation/infection of a salivary gland can cause painful swelling, fever or purulent duct\ndischarge. Assessment identifies infection, obstruction or systemic cause. Management may include\nhydration, gland massage, oral hygiene, analgesia and clinician-directed antimicrobial treatment when\nbacterial infection is suspected.\nMucocele: mucus extravasation or retention can produce a soft, often bluish swelling, commonly on the\nlower lip. Persistent, recurrent or atypical lesions require dental assessment to distinguish other\npathology; treatment may involve observation or surgical management.\nOral candidiasis: fungal overgrowth may cause removable white plaques or erythematous soreness,\nespecially with dry mouth, immunosuppression, dentures or antibiotics. Management addresses\npredisposing factors and clinician-prescribed antifungal therapy where indicated.\nRecurrent aphthous ulcers: painful shallow ulcers can recur on non-keratinised mucosa. Consider\ntriggers and systemic associations when severe or persistent. Persistent ulcers, indurated lesions,\nunexplained bleeding or lesions lasting more than about two weeks need professional assessment to\nexclude serious disease.\n\n7.7 Prevention and clinical approach\nAssess salivary symptoms, medication history, hydration, oral hygiene, caries history and mucosal\nchanges. Examine gland openings and palpate glands when indicated. Imaging and laboratory testing\nare selected based on suspected obstruction, infection, autoimmune disease or mass.\nPreventive care for dry mouth includes frequent water intake, sugar-free stimulation when safe, fluoride\ntoothpaste and professional fluoride strategies, limiting frequent fermentable carbohydrate exposure,\ndenture hygiene and regular recall. A persistent gland mass, facial weakness, rapid enlargement or\nunexplained numbness requires prompt specialist evaluation.\nExam-focused recall\nParotid = serous/Stensen; submandibular = mostly serous/Wharton; sublingual = mostly\nmucous/multiple ducts. Mucosa is masticatory, lining or specialised.\nClinical safety note\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  },
  {
    "id": "topic-8",
    "topicNumber": 8,
    "title": "Temporomandibular Joint (TMJ)",
    "subjectId": 1,
    "subjectTitle": "Dental Anatomy, Embryology & Oral Histology",
    "stageNum": "01",
    "keywords": [
      "tmj",
      "temporomandibular joint",
      "articular disc",
      "glenoid fossa",
      "mandibular condyle",
      "retrodiscal tissue",
      "lateral pterygoid",
      "rotation",
      "translation",
      "tmd",
      "disc displacement with reduction",
      "clicking",
      "lockjaw"
    ],
    "filename": "08_Temporomandibular_Joint_TMJ.pdf",
    "pages": 4,
    "content": "BDS FIRST-YEAR\nTOPIC 8\n8. Temporomandibular Joint (TMJ)\nDental Anatomy • Embryology • Oral Histology\nDetailed topic notes with explanations, schematic diagrams, clinical\ncorrelations, common problems, diagnostic principles, management concepts\nand examination recall.\nLearning approach\nUnderstand the normal anatomy or developmental sequence first. Then study how abnormalities arise,\nhow they present clinically, and the principles used to investigate and manage them.\n\nTopic overview\nThe temporomandibular joint connects the mandibular condyle to the temporal bone. It is a paired\nsynovial joint that works with the opposite side during chewing, speech and swallowing. Its articular\ndisc, ligaments and muscles coordinate hinge-like rotation and gliding translation.\nTemporal bone Articular disc\nMandibular condyle\nSimplified sagittal view\n8.1 Articular anatomy\nThe mandibular condyle articulates with the mandibular fossa and articular eminence of the temporal\nbone. An articular disc of dense fibrocartilage lies between the condyle and temporal component. The\ndisc divides the joint into superior and inferior synovial compartments.\nUnlike many synovial joints, the functional articular surfaces of the TMJ are covered by fibrocartilage\nrather than typical hyaline cartilage. The joint is enclosed by a fibrous capsule and lined internally by\nsynovial membrane in non-articular regions.\nThe disc has anterior and posterior attachments and is stabilised by the capsule, ligaments and\nsurrounding muscles. Its intermediate zone is thinner and is the principal load-bearing region during\nnormal function.\n8.2 Ligaments\nThe temporomandibular ligament reinforces the lateral capsule and limits excessive posterior and\ninferior movement. The sphenomandibular and stylomandibular ligaments are accessory ligaments that\nhelp limit movement but are not the primary stabilisers of the joint.\nCapsular and ligamentous support protects the joint from excessive translation and helps guide\nmandibular movement.\n8.3 Movements and mechanics\nDuring early mouth opening, the condyle primarily rotates beneath the disc in the inferior (lower) joint\ncompartment. With wider opening, the condyle-disc complex translates anteriorly along the articular\neminence in the superior (upper) compartment.\nClosing reverses these movements. Protrusion and retrusion involve coordinated translation. Lateral\nexcursion requires asymmetric movement of the two joints: the working-side condyle mainly rotates\nwith limited translation, while the balancing-side condyle translates forward, downward and medially.\nThe TMJ is therefore described as a ginglymoarthrodial joint: both hinge (rotation) and gliding\n(translation) movements occur.\n8.4 Muscles of mastication\n\nMasseter: powerful elevator of the mandible. Temporalis: elevates and its posterior fibres assist\nretrusion. Medial pterygoid: elevates and assists protrusion and contralateral excursion. Lateral\npterygoid: contributes to protrusion and translation of the condyle-disc complex; its role in opening is\ncoordinated with suprahyoid muscles.\nDigastric and other suprahyoid muscles assist mandibular depression when the hyoid is stabilised. All\nmuscles of mastication receive motor innervation from the mandibular division of the trigeminal nerve\n(V3).\n8.5 Nerve and blood supply\nSensory innervation is mainly through branches of V3, especially the auriculotemporal nerve;\nmasseteric nerve contributions may supply parts of the capsule. Arterial supply comes from branches of\nthe superficial temporal and maxillary arterial systems.\nPain around the joint can be referred from muscles, teeth, ear, salivary glands, cervical structures or\nneural conditions. A careful differential diagnosis is therefore essential.\n8.6 TMJ disorders and clinical problems\nTemporomandibular disorders (TMD): an umbrella term for conditions affecting the joint, masticatory\nmuscles or associated headache. Symptoms may include jaw pain, stiffness, limited movement, locking\nand painful clicking. Painless clicking alone is common and often does not require treatment.\nDisc displacement: the disc may be displaced relative to the condyle. Displacement with reduction can\nproduce clicking; displacement without reduction may be associated with limited opening or locking.\nDiagnosis is based on history and examination; MRI may be considered when internal soft-tissue\nanatomy will change management.\nMyofascial pain: pain arises from masticatory muscles and may be associated with clenching, stress,\nsleep disturbance or other pain conditions. Management commonly begins with education, habit\nmodification, soft diet during flares, heat/cold, graded exercises and physiotherapy.\nArthritis / degenerative joint disease: can cause pain, crepitus and movement limitation. Management is\ntailored to cause and severity; conservative measures are generally considered first.\nDislocation: the condyle moves anterior to the articular eminence and cannot return without assistance,\noften leaving the mouth open. This requires prompt clinical reduction by a trained professional and\nevaluation of recurrence or underlying factors.\nAnkylosis: fibrous or bony fusion causes restricted movement and may affect facial growth if it occurs in\nchildhood. Management is specialist and may involve surgery and long-term rehabilitation.\n8.7 Diagnosis and management principles\nHistory should assess pain location, onset, duration, aggravating factors, trauma, locking, noises,\nheadache, parafunction and functional impact. Examination includes range of opening, deviation, joint\nsounds, muscle and joint tenderness, occlusion and exclusion of dental or ear causes.\nImaging is not required for every patient. Panoramic imaging, CT/CBCT or MRI may be selected\naccording to the suspected bone, disc or soft-tissue problem. Red flags such as trauma with suspected\nfracture, fever/swelling, rapidly progressive limitation, neurological signs, cancer history or unexplained\nweight loss require urgent assessment.\nConservative care is usually first-line for uncomplicated TMD: education, temporary soft diet, heat or\ncold, gentle jaw exercises, reduction of clenching/gum chewing/nail biting, sleep and stress\nmanagement, and clinician-guided analgesia or physiotherapy. Intraoral appliances may be considered\nfor selected patients but should not permanently alter the bite.\nMore invasive options such as arthrocentesis, arthroscopy or open surgery are reserved for selected\ncases after specialist assessment. Irreversible bite adjustment or orthodontic treatment should not be\nused simply as a presumed cure for TMD; evidence does not support malocclusion as a general cause of\n\nTMD.\nExam-focused recall\nTMJ has a fibrocartilage disc and upper/lower compartments. Opening combines rotation then\ntranslation. Conservative management is generally preferred initially for TMD.\nClinical safety note\nThese notes are for undergraduate learning. They do not replace current BDS textbooks, institutional\nteaching, clinical supervision or patient-specific diagnosis. Persistent pain, swelling, unexplained oral\nlesions, facial asymmetry, difficulty swallowing or breathing, or significant trauma requires professional\nassessment.\nSuggested study method\n1. Read the overview and learn the terminology.\n2. Redraw the schematic from memory and label every structure.\n3. Explain each clinical condition using cause → mechanism → signs/symptoms → investigations →\nmanagement principles.\n4. Revise the exam-focused recall before attempting viva questions.\nSource basis: the eight-topic outline in the uploaded “Video Scripts: Dental Anatomy, Embryology and Oral Histology”\nfile, expanded into study notes. Additional standard educational context is included where needed for explanation."
  }
];

export const BDS_CURRICULUM_SUBJECTS: BdsSubjectCurriculum[] = [
  {
    id: 1,
    stageNum: '01',
    stageTitle: 'Foundations',
    title: 'Dental Anatomy, Embryology & Oral Histology',
    summary: 'Odontogenesis, permanent and deciduous tooth morphology, numbering systems, and oral tissue histology.',
    topics: [
      'Development of teeth (odontogenesis)',
      'Morphology of permanent teeth',
      'Morphology of deciduous teeth',
      'Tooth identification and numbering systems',
      'Structure of enamel, dentin, cementum and pulp',
      'Development of jaws and oral cavity',
      'Salivary glands and oral mucosa',
      'Temporomandibular joint (TMJ)'
    ],
    clinicalCorrelations: [
      'Amelogenesis & dentinogenesis imperfecta diagnosis',
      'Dental numbering (FDI vs Universal) in clinical charts',
      'Deciduous tooth conservation to preserve arch integrity & prevent space loss',
      'Pulp capping boundaries based on tubular anatomy and odontoblastic reparative capability',
      'TMJ disc displacement and TMD management'
    ]
  },
  {
    id: 2,
    stageNum: '01',
    stageTitle: 'Foundations',
    title: 'Dental Materials',
    summary: 'Physical and chemical properties of impression materials, restorative resins, ceramics, and casting alloys.',
    topics: [
      'Gypsum products (Type I–V plaster & stone)',
      'Impression materials (Alginate, polyethers, addition silicones)',
      'Dental waxes (Inlay, casting, baseplate)',
      'Dental cements (Zinc phosphate, Polycarboxylate, GIC, Resin)',
      'Restorative materials (Amalgam, Composites, Compomers)',
      'Dental amalgam (Alloy compositions, trituration, mercury hygiene)',
      'Composite resins (Microfill, hybrid, nanofill, light-cure kinetics)',
      'Acrylic resins (Heat cure, self cure for dentures)',
      'Dental ceramics (Feldspathic, zirconia, lithium disilicate)',
      'Casting alloys (High noble, noble, base metal)',
      'Materials used in crowns, bridges and dentures'
    ],
    clinicalCorrelations: [
      'Water:powder ratio control in gypsum to prevent voids and dimensional distortion',
      '460nm LED light curing depth of cure (2mm increment rule)',
      'GIC fluoride release and chemical adhesion to enamel and dentin',
      'Acid etch 37% phosphoric acid micro-retention pattern'
    ]
  },
  {
    id: 3,
    stageNum: '02',
    stageTitle: 'Preclinical Labs',
    title: 'Preclinical Conservative Dentistry',
    summary: 'Caries classification, cavity design principles, restorative techniques, and dental hand instrumentation.',
    topics: [
      'Principles of cavity preparation (G.V. Black classification Class I–VI)',
      'Classification of dental caries (Primary, secondary, arrested)',
      'Amalgam cavity preparation (Outline form, resistance & retention form)',
      'Composite cavity preparation (Minimal intervention dentistry)',
      'Restorative techniques (Beveling, etching, bonding, incremental cure)',
      'Instrument identification (Enamel hatchet, gingival margin trimmer, chisel)',
      'Dental hand instruments & rotary burs (Diamond vs Carbide)'
    ],
    clinicalCorrelations: [
      'Preservation of marginal ridges to prevent cusp fracture',
      'Cavosurface margin design: butt joint for amalgam vs 45-degree bevel for composite',
      'Water spray cooling on high-speed handpiece (>200,000 RPM) to prevent thermal pulp necrosis'
    ]
  },
  {
    id: 4,
    stageNum: '02',
    stageTitle: 'Preclinical Labs',
    title: 'Preclinical Prosthodontics',
    summary: 'Foundational denture fabrication, casts, jaw relation recording, articulator mounting, and teeth setting.',
    topics: [
      'Complete denture construction steps',
      'Partial denture basics (Kennedy classification Class I–IV)',
      'Impression techniques (Primary compound/alginate, secondary zinc oxide eugenol)',
      'Dental casts (Diagnostic, master cast poured in dental stone)',
      'Jaw relations (Vertical dimension of rest vs occlusion, centric relation)',
      'Articulators (Simple hinge, mean value, semi-adjustable)',
      'Teeth arrangement & balanced occlusion',
      'Denture processing, deflasking, and finishing'
    ],
    clinicalCorrelations: [
      'Post-palatal seal area (Ah line) establishment for denture retention',
      'Free-way space calculation (VDR - VDO = 2 to 4 mm)'
    ]
  },
  {
    id: 5,
    stageNum: '03',
    stageTitle: 'Pathology & Diagnostics',
    title: 'Oral Pathology & Oral Microbiology',
    summary: 'Histopathology and microbiology of dental caries, pulp/periapical lesions, oral cysts, and tumours.',
    topics: [
      'Dental caries histology (Zones of enamel and dentin caries)',
      'Pulp diseases (Reversible pulpitis, irreversible pulpitis, necrosis)',
      'Periapical diseases (Acute apical periodontitis, apical abscess, granuloma)',
      'Cysts of the oral cavity (Radicular, dentigerous, odontogenic keratocyst)',
      'Odontogenic tumours (Ameloblastoma, odontoma, cementoblastoma)',
      'Oral cancer (Squamous cell carcinoma histology and TNM staging)',
      'Oral precancerous lesions (Leukoplakia, erythroplakia, oral submucous fibrosis)',
      'Diseases of salivary glands (Sialadenitis, pleomorphic adenoma)',
      'Developmental abnormalities of teeth',
      'Oral microorganisms and infections (Streptococcus mutans, Actinomyces, Candida)'
    ],
    clinicalCorrelations: [
      'Electric pulp test and cold thermal test interpretation',
      'Biopsy techniques: incisional vs excisional biopsy rules',
      'Differentiation of radicular cyst from periapical granuloma'
    ]
  },
  {
    id: 6,
    stageNum: '03',
    stageTitle: 'Pathology & Diagnostics',
    title: 'Oral Medicine & Radiology',
    summary: 'Systematic oral diagnosis, potentially malignant disorders, intraoral/extraoral radiography, and CBCT.',
    topics: [
      'Clinical examination of the oral cavity',
      'Oral ulcers and lesions (Aphthous, herpetic, traumatic)',
      'White and red lesions (Lichen planus, leukoplakia, candidiasis)',
      'Oral potentially malignant disorders (OPMDs)',
      'Oral cancer diagnosis and lymph node staging',
      'Dental radiographic techniques (Paralleling vs bisecting angle)',
      'Intraoral radiographs (IOPA, Bitewing, Occlusal)',
      'Interpretation of dental X-rays (Radiolucencies vs radiopacities)',
      'CBCT fundamentals (Field of view, spatial resolution, implant planning)'
    ],
    clinicalCorrelations: [
      'Bitewing radiography for interproximal caries detection before cavitating',
      'Radiation protection ALARA / ALADA principles and thyroid collar'
    ]
  },
  {
    id: 7,
    stageNum: '04',
    stageTitle: 'Restorative & Periodontics',
    title: 'Conservative Dentistry & Endodontics',
    summary: 'Endodontic root canal anatomy, pulp vitality diagnosis, instrumentation, obturation, and tooth restoration.',
    topics: [
      'Diagnosis of dental caries & pulp vitality tests',
      'Cavity preparation & adhesive restoration',
      'Direct and indirect pulp capping (MTA, Biodentine, Calcium hydroxide)',
      'Root canal anatomy (Vertucci canal classifications)',
      'Root canal instrumentation (Step-back, crown-down, rotary NiTi files)',
      'Root canal irrigation (Sodium hypochlorite 1–5.25%, EDTA 17%)',
      'Obturation techniques (Cold lateral condensation, warm vertical compaction)',
      'Endodontic complications (Ledge, perforation, instrument separation)',
      'Restoration of endodontically treated teeth (Post & core, full crowns)'
    ],
    clinicalCorrelations: [
      'Rubber dam isolation is mandatory for all endodontic therapies',
      'Working length determination with electronic apex locator + confirmatory IOPA',
      'Coronal seal importance to prevent microleakage failure'
    ]
  },
  {
    id: 8,
    stageNum: '04',
    stageTitle: 'Restorative & Periodontics',
    title: 'Prosthodontics',
    summary: 'Removable and fixed prostheses, dental implants, occlusion principles, and maxillofacial rehabilitation.',
    topics: [
      'Complete dentures & residual ridge resorption',
      'Removable partial dentures (Rest seats, major/minor connectors, clasps)',
      'Fixed partial dentures (Abutment preparation, margin designs, pontic designs)',
      'Crowns and bridges (Full cast, PFM, all-ceramic preparations)',
      'Dental implants (Osseointegration, bone density D1–D4, surgical guides)',
      'Impression procedures & gingival retraction cords',
      'Occlusion (Mutually protected, group function, canine guidance)',
      'Maxillofacial prosthetics (Obturators, auricular/ocular prostheses)'
    ],
    clinicalCorrelations: [
      'Ante\'s law for bridge abutment root surface area evaluation',
      'Ferrule effect minimum 1.5–2.0 mm for crown longevity'
    ]
  },
  {
    id: 9,
    stageNum: '04',
    stageTitle: 'Restorative & Periodontics',
    title: 'Periodontology',
    summary: 'Gingival and periodontal health, calculus control, scaling and root planing, and periodontal surgery.',
    topics: [
      'Anatomy of periodontium (Gingiva, periodontal ligament, cementum, alveolar bone)',
      'Gingivitis (Biofilm-induced, non-biofilm induced)',
      'Periodontitis (AAP/EFP Staging I–IV and Grading A–C classification)',
      'Periodontal examination (Probing depth, clinical attachment loss CAL, furcation)',
      'Plaque and calculus composition (Supragingival vs subgingival calculus)',
      'Scaling and root planing (Ultrasonic vs hand Gracey curettes 1/2 to 13/14)',
      'Periodontal surgery (Gingivectomy, modified Widman flap, regenerative grafts)',
      'Gingival recession (Miller and Cairo classifications)',
      'Periodontal maintenance and supportive periodontal therapy (SPT)'
    ],
    clinicalCorrelations: [
      'Biological width (supracrestal tissue attachment ~2.04 mm) preservation',
      'Bleeding on probing (BOP) as cardinal indicator of active periodontal inflammation'
    ]
  },
  {
    id: 10,
    stageNum: '05',
    stageTitle: 'Surgery & Orthodontics',
    title: 'Oral & Maxillofacial Surgery',
    summary: 'Local anaesthesia, impacted tooth extractions, facial trauma management, jaw fractures, and surgical care.',
    topics: [
      'Local anaesthesia (Lidocaine 2% with 1:100k adrenaline, IANB, infiltration)',
      'Dental extractions (Forceps, elevators, physics forceps, luxators)',
      'Impacted teeth (Mandibular third molar Winter\'s and Pell & Gregory classifications)',
      'Surgical instruments (Scalpels #15, periosteal elevators, bone rongeurs, sutures)',
      'Management of oral infections & fascial spaces (Ludwig\'s angina, canine space)',
      'Facial trauma & jaw fractures (Le Fort I, II, III, mandibular angle/parasymphysis)',
      'Oral surgical procedures (Apicoectomy, cyst enucleation, biopsy)',
      'Preoperative evaluation, medical emergencies (Syncope, anaphylaxis, local anesthetic toxicity)'
    ],
    clinicalCorrelations: [
      'Aspiration test before every local anesthetic block injection to prevent intravascular injection',
      'Maximum recommended dose of Lidocaine: 4.4 mg/kg plain, 7 mg/kg with epinephrine',
      'Dry socket (alveolar osteitis) presentation 3-4 days post-op and dressing management'
    ]
  },
  {
    id: 11,
    stageNum: '05',
    stageTitle: 'Surgery & Orthodontics',
    title: 'Orthodontics',
    summary: 'Craniofacial growth, malocclusion classification, cephalometrics, fixed/removable appliances, and retention.',
    topics: [
      'Growth and development of jaws (Intramembranous vs endochondral ossification)',
      'Classification of malocclusion (Angle\'s Class I, Class II Div 1 & 2, Class III)',
      'Cephalometrics (SNA, SNB, ANB angles, cephalometric landmarks)',
      'Dental crowding & arch perimeter discrepancy analysis',
      'Orthodontic appliances (Removable Hawley, functional Twin Block, fixed straight-wire)',
      'Biomechanics of tooth movement (Hyalinization, frontal vs undermining resorption)',
      'Growth modification (Headgear, facemask, rapid maxillary expansion RME)',
      'Retention and relapse (Hawley retainer, vacuum-formed Essix, bonded wire)'
    ],
    clinicalCorrelations: [
      'Peak pubertal growth velocity timing for functional appliance therapy',
      'Root resorption risk monitoring during high-magnitude orthodontic forces'
    ]
  },
  {
    id: 12,
    stageNum: '06',
    stageTitle: 'Paediatric & Preventive Dentistry',
    title: 'Paediatric & Preventive Dentistry',
    summary: 'Primary dentition care, childhood caries prevention, pulp therapy, sealants, and behaviour management.',
    topics: [
      'Development of primary teeth & eruption chronology',
      'Dental caries in children (Early childhood caries ECC etiology & presentation)',
      'Pulp therapy in primary teeth (Formocresol pulpotomy, ferric sulfate, MTA, zinc oxide pulpectomy)',
      'Fluoride therapy (Systemic fluoridation, topical APF gel, 5% sodium fluoride varnish)',
      'Pit and fissure sealants (Resin-based vs GIC sealants, etching protocols)',
      'Space maintainers (Band and loop, distal shoe, lingual arch, Nance appliance)',
      'Behaviour management (Tell-show-do, positive reinforcement, nitrous oxide sedation)',
      'Dental trauma in children (Crown fractures, luxation injuries, avulsion management)'
    ],
    clinicalCorrelations: [
      'Tooth avulsion urgent management: immediate reimplantation or storage in HBSS / cold milk',
      'Distal shoe space maintainer indication when primary second molar lost before permanent first molar erupts'
    ]
  },
  {
    id: 13,
    stageNum: '06',
    stageTitle: 'Paediatric & Preventive Dentistry',
    title: 'Public Health Dentistry',
    summary: 'Dental epidemiology, community oral health surveys, fluoridation, dental indices, and school programmes.',
    topics: [
      'Community oral health & healthcare delivery systems',
      'Dental epidemiology (Incidence, prevalence, risk factors)',
      'Oral health surveys (WHO oral health assessment form and basic methods)',
      'Dental health education and health promotion models',
      'Fluoridation (Community water fluoridation 0.7 ppm, milk fluoridation, salt fluoridation)',
      'Preventive dental programmes and ART (Atraumatic Restorative Treatment)',
      'Dental indices (DMFT / deft for caries, CPITN / CPI for periodontal status, OHI-S for hygiene)',
      'School dental health programmes and oral health camps'
    ],
    clinicalCorrelations: [
      'Dean\'s fluorosis index interpretation vs dental caries prevention window',
      'DMFT calculation rules (missing due to caries vs orthodontic extraction distinctions)'
    ]
  }
];

export const OPENSMILE_CLINICAL_SIM_GUIDE = `
OpenSmile 3D Clinical Simulator Guidelines & Protocols:
1. Local Anesthesia Simulation:
   - Drugs: Lidocaine 2% + 1:100,000 Epinephrine, Mepivacaine 3%, Articaine 4% + 1:100,000 Epinephrine, Bupivacaine 0.5%.
   - Safety rule: Always perform an Aspiration Test before injection to ensure the needle is not inside a blood vessel.
   - Intravascular injection signs: Rapid tachycardia (HR spike > 120 bpm), tremor, diaphoresis, systemic toxicity risk.
   - Dosage: 1 cartridge = 1.8 mL (36 mg Lidocaine, 0.018 mg epinephrine). Max safe dose = 7.0 mg/kg with epinephrine.
2. Cavity Preparation & Handpiece Simulation:
   - Handpiece: High-speed air turbine (200,000 - 400,000 RPM) with water coolant spray to prevent pulp overheating (>5.5°C rise causes irreversible pulpitis).
   - Bur selection: Diamond round bur for enamel entry & caries outline; carbide fissure bur for wall smoothing; spoon excavator for soft infected dentin near pulp.
   - Bur Depth:
     - 0.0 - 1.5 mm: Enamel layer (painless, mineralized).
     - 1.5 - 3.0 mm: Dentin layer (sensitive, dentinal tubules, hydrodynamic fluid movement).
     - > 3.0 mm: Risk of mechanical or carious pulp horn exposure!
   - Complication handling: If blood oozes from pinpoint pulp exposure in a clean field, perform direct pulp capping with MTA / Biodentine or initiate pulpotomy.
3. Adhesive Restoration Steps:
   - Etching: 37% Phosphoric acid on enamel for 15-20s, dentin for 10-15s. Rinse thoroughly for 15s and gently blot dry (do not desiccate dentin).
   - Bonding: Apply universal bonding agent, gently air thin for 5s, light cure for 10s.
   - Composite placement: Layer increments <= 2.0 mm to minimize polymerization shrinkage stress and achieve full depth of cure.
   - Light cure: LED curing light (460-470 nm blue wavelength) at >= 1000 mW/cm² for 20s per increment.
   - Finishing & Polishing: Fine diamond finishing burs, sandpaper discs, silicone polishers with prophy paste.
`;

export function findRelevantBdsContext(query: string, currentSubjectId?: number): string {
  const q = query.toLowerCase();
  const matchedSnippets: string[] = [];

  // Match topic guides
  for (const guide of BDS_TOPIC_GUIDES) {
    const isSubjectMatch = currentSubjectId && guide.subjectId === currentSubjectId;
    const isKeywordMatch = guide.keywords.some((k) => q.includes(k.toLowerCase())) ||
      q.includes(guide.title.toLowerCase()) ||
      guide.content.toLowerCase().includes(q.slice(0, 20));

    if (isSubjectMatch || isKeywordMatch) {
      // Pick the most relevant section from the topic guide
      const lines = guide.content.split('\n');
      const relevantLines = lines.slice(0, 60).join('\n');
      matchedSnippets.push(
        `### [Official Topic Guide: ${guide.title}]\n${relevantLines}\n`
      );
      if (matchedSnippets.length >= 2) break;
    }
  }

  // Match subject curriculum
  for (const sub of BDS_CURRICULUM_SUBJECTS) {
    if (
      sub.id === currentSubjectId ||
      q.includes(sub.title.toLowerCase()) ||
      sub.topics.some((t) => q.includes(t.toLowerCase()))
    ) {
      matchedSnippets.push(
        `### [BDS Curriculum: ${sub.stageTitle} - ${sub.title}]\n- Summary: ${sub.summary}\n- Key Topics: ${sub.topics.join(', ')}\n- Clinical Pearls: ${sub.clinicalCorrelations.join('; ')}\n`
      );
      break;
    }
  }

  if (q.includes('sim') || q.includes('anesthesia') || q.includes('bur') || q.includes('drill') || q.includes('pulp') || q.includes('cure') || q.includes('inject')) {
    matchedSnippets.push(OPENSMILE_CLINICAL_SIM_GUIDE);
  }

  return matchedSnippets.join('\n\n');
}
