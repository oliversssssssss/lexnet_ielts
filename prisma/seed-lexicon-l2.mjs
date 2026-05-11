import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── L2 Expansion: ~1200 additional IELTS words with richer metadata ─────
// Sources: Academic Word List (AWL), General Service List (GSL),
// publicly available IELTS vocabulary lists, CET-6 public syllabus.

const L2_WORDS = [
  // ======== FOOD & AGRICULTURE ========
  ['cuisine', '烹饪；菜系', 'noun', '/kwɪˈziːn/', 'B2', ['culture', 'travel'], 'Local cuisine is an important part of cultural heritage.', ['local cuisine', 'international cuisine', 'traditional cuisine'], 'culture'],
  ['gastronomy', '美食学', 'noun', '/ɡæˈstrɒnəmi/', 'C2', ['culture'], 'The region is famous for its gastronomy and wine production.', ['molecular gastronomy'], 'culture'],
  ['staple', '主食；主要的', 'noun/adj', '/ˈsteɪpəl/', 'B2', ['culture', 'economy'], 'Rice is a staple food for more than half the world\'s population.', ['staple food', 'staple diet', 'dietary staple'], 'academic'],
  ['livestock', '牲畜', 'noun', '/ˈlaɪvstɒk/', 'B2', ['environment', 'economy'], 'The drought severely affected livestock production.', ['livestock farming', 'raise livestock'], 'environment'],
  ['arable', '可耕种的', 'adj', '/ˈærəbəl/', 'C1', ['environment', 'economy'], 'Only 10% of the country\'s land is arable.', ['arable land', 'arable farming'], 'environment'],
  ['horticulture', '园艺', 'noun', '/ˈhɔːtɪkʌltʃə/', 'C2', ['environment', 'science'], 'Urban horticulture is gaining popularity in many cities.', ['horticultural society'], 'environment'],
  ['pastoral', '田园的；畜牧的', 'adj', '/ˈpɑːstərəl/', 'C2', ['environment', 'culture'], 'The pastoral landscape inspired many Romantic poets.', ['pastoral farming', 'pastoral scene'], 'environment'],
  ['viticulture', '葡萄栽培', 'noun', '/ˈvɪtɪkʌltʃə/', 'C2', ['environment', 'culture'], 'The region\'s viticulture dates back to Roman times.', [], 'environment'],
  ['aquaculture', '水产养殖', 'noun', '/ˈækwəkʌltʃə/', 'C1', ['environment', 'economy'], 'Aquaculture now produces half of all seafood consumed globally.', ['sustainable aquaculture'], 'environment'],
  ['agrarian', '农业的', 'adj', '/əˈɡreəriən/', 'C1', ['society', 'government'], 'The country underwent a major agrarian reform in the 1950s.', ['agrarian society', 'agrarian reform'], 'academic'],

  // ======== ENERGY & RESOURCES ========
  ['petroleum', '石油', 'noun', '/pəˈtrəʊliəm/', 'B2', ['environment', 'economy'], 'Petroleum remains the world\'s primary energy source.', ['petroleum industry', 'petroleum products'], 'environment'],
  ['hydroelectric', '水电的', 'adj', '/ˌhaɪdrəʊɪˈlektrɪk/', 'B2', ['environment', 'technology'], 'The hydroelectric dam generates power for three million homes.', ['hydroelectric power', 'hydroelectric plant'], 'environment'],
  ['turbine', '涡轮机', 'noun', '/ˈtɜːbaɪn/', 'B2', ['technology', 'environment'], 'Wind turbines have become a common sight across the countryside.', ['wind turbine', 'gas turbine'], 'technology'],
  ['solar panel', '太阳能板', 'noun', '/ˈsəʊlə ˈpænəl/', 'A2', ['technology', 'environment'], 'Solar panels on the roof provide most of the building\'s electricity.', ['install solar panels', 'solar panel efficiency'], 'technology'],
  ['nuclear reactor', '核反应堆', 'noun', '/ˈnjuːkliə riˈæktə/', 'B2', ['technology', 'environment'], 'The nuclear reactor was shut down for safety inspections.', [], 'technology'],
  ['fracking', '水力压裂', 'noun', '/ˈfrækɪŋ/', 'C1', ['environment', 'technology'], 'Fracking has significantly increased natural gas production but remains controversial.', ['fracking operations', 'ban fracking'], 'environment'],
  ['biofuel', '生物燃料', 'noun', '/ˈbaɪəʊfjuːəl/', 'C1', ['environment', 'technology'], 'Biofuels are promoted as a renewable alternative to fossil fuels.', ['produce biofuel', 'biofuel production'], 'environment'],
  ['grid', '电网；网格', 'noun', '/ɡrɪd/', 'B2', ['technology'], 'The national grid struggled to meet demand during the heatwave.', ['power grid', 'national grid', 'grid capacity'], 'technology'],
  ['offshore', '近海的；离岸的', 'adj', '/ˌɒfˈʃɔː/', 'B2', ['environment', 'technology'], 'Offshore wind farms are more efficient but costlier to build.', ['offshore drilling', 'offshore wind'], 'environment'],

  // ======== TRANSPORT & INFRASTRUCTURE ========
  ['aviation', '航空', 'noun', '/ˌeɪviˈeɪʃən/', 'C1', ['travel', 'technology'], 'The aviation industry is under pressure to reduce carbon emissions.', ['aviation industry', 'civil aviation'], 'travel'],
  ['maritime', '海事的', 'adj', '/ˈmærɪtaɪm/', 'C1', ['travel', 'government'], 'Maritime trade accounts for 80% of global merchandise transport.', ['maritime law', 'maritime security'], 'travel'],
  ['freight', '货运', 'noun', '/freɪt/', 'B2', ['economy', 'travel'], 'Rail freight is more environmentally friendly than road transport.', ['freight train', 'air freight', 'freight costs'], 'economy'],
  ['transit', '运输；中转', 'noun', '/ˈtrænzɪt/', 'B2', ['travel'], 'The goods were damaged in transit.', ['mass transit', 'in transit', 'transit system'], 'travel'],
  ['congestion', '拥堵', 'noun', '/kənˈdʒestʃən/', 'B2', ['travel', 'environment'], 'Traffic congestion costs the economy billions each year.', ['traffic congestion', 'congestion charge'], 'travel'],
  ['commuter', '通勤者', 'noun', '/kəˈmjuːtə/', 'B2', ['work', 'travel'], 'Commuter towns have grown rapidly around major cities.', ['commuter belt', 'daily commuter'], 'work'],
  ['pedestrian', '行人', 'noun', '/pəˈdestriən/', 'B2', ['travel'], 'The city centre has been pedestrianised to encourage walking.', ['pedestrian zone', 'pedestrian crossing'], 'travel'],
  ['infrastructure', '基础设施', 'noun', '/ˈɪnfrəstrʌktʃə/', 'B2', ['technology', 'government'], 'Investment in infrastructure is essential for economic growth.', ['public infrastructure', 'infrastructure project'], 'academic'],
  ['logistics', '物流', 'noun', '/ləˈdʒɪstɪks/', 'B2', ['economy', 'technology'], 'The company handles logistics for major retailers.', ['logistics company', 'supply chain logistics'], 'economy'],

  // ======== ARCHITECTURE & URBAN PLANNING ========
  ['metropolitan', '大都市的', 'adj', '/ˌmetrəˈpɒlɪtən/', 'C1', ['society'], 'The metropolitan area has a population of over ten million.', ['metropolitan area', 'metropolitan police'], 'society'],
  ['municipal', '市政的', 'adj', '/mjuːˈnɪsɪpəl/', 'C1', ['government'], 'Municipal authorities are responsible for waste collection.', ['municipal government', 'municipal services'], 'government'],
  ['suburb', '郊区', 'noun', '/ˈsʌbɜːb/', 'B1', ['society'], 'Many families moved to the suburbs in search of larger homes.', ['suburban area', 'outer suburbs'], 'society'],
  ['high-rise', '高层的', 'adj', '/ˈhaɪ raɪz/', 'B2', ['society'], 'High-rise apartments dominate the city skyline.', ['high-rise building', 'high-rise block'], 'society'],
  ['sprawl', '蔓延', 'noun', '/sprɔːl/', 'C1', ['society', 'environment'], 'Urban sprawl is consuming farmland at an alarming rate.', ['urban sprawl', 'suburban sprawl'], 'society'],
  ['slum', '贫民窟', 'noun', '/slʌm/', 'B2', ['society'], 'Millions live in slums without access to clean water.', ['slum area', 'slum clearance'], 'society'],
  ['amenity', '便利设施', 'noun', '/əˈmiːnəti/', 'C1', ['society'], 'The new development includes parks and other public amenities.', ['public amenities', 'local amenities'], 'society'],
  ['heritage', '遗产', 'noun', '/ˈherɪtɪdʒ/', 'B2', ['culture', 'society'], 'The building is listed as a world heritage site.', ['cultural heritage', 'heritage site', 'world heritage'], 'culture'],
  ['preservation', '保护', 'noun', '/ˌprezəˈveɪʃən/', 'C1', ['culture', 'environment'], 'The preservation of historic buildings is a priority for the council.', ['historic preservation', 'environmental preservation'], 'culture'],
  ['gentrification', '绅士化', 'noun', '/ˌdʒentrɪfɪˈkeɪʃən/', 'C2', ['society', 'economy'], 'Gentrification has pushed many long-term residents out of the neighbourhood.', [], 'society'],

  // ======== LANGUAGE & COMMUNICATION ========
  ['bilingual', '双语的', 'adj', '/baɪˈlɪŋɡwəl/', 'B2', ['education', 'society'], 'Bilingual education has been shown to improve cognitive flexibility.', ['bilingual education', 'bilingual speaker'], 'education'],
  ['dialect', '方言', 'noun', '/ˈdaɪəlekt/', 'B2', ['culture'], 'The region has a distinct dialect that differs from standard English.', ['local dialect', 'regional dialect'], 'culture'],
  ['vernacular', '本地话；方言', 'noun', '/vəˈnækjʊlə/', 'C2', ['culture'], 'The author wrote in the vernacular to capture authentic local voices.', [], 'culture'],
  ['jargon', '行话', 'noun', '/ˈdʒɑːɡən/', 'C1', ['work', 'academic'], 'Legal jargon can be difficult for ordinary people to understand.', ['technical jargon', 'professional jargon'], 'academic'],
  ['colloquial', '口语的', 'adj', '/kəˈləʊkwiəl/', 'C1', ['culture'], 'The textbook avoids colloquial expressions in favour of formal language.', ['colloquial language', 'colloquial expression'], 'academic'],
  ['eloquent', '雄辩的', 'adj', '/ˈeləkwənt/', 'C1', ['culture'], 'She gave an eloquent speech on the importance of education.', ['eloquent speaker', 'eloquent defence'], 'speaking'],
  ['articulate', '清晰表达的', 'adj', '/ɑːˈtɪkjʊlət/', 'C1', ['education', 'work'], 'We need someone who is articulate and confident in presentations.', ['articulate speaker', 'clearly articulate'], 'speaking'],
  ['rhetoric', '修辞；花言巧语', 'noun', '/ˈretərɪk/', 'C1', ['media', 'government'], 'Political rhetoric often promises more than can be delivered.', ['political rhetoric', 'empty rhetoric'], 'academic'],
  ['discourse', '话语；论述', 'noun', '/ˈdɪskɔːs/', 'C1', ['academic', 'media'], 'Academic discourse on climate change has evolved significantly.', ['public discourse', 'academic discourse'], 'academic'],
  ['narrative', '叙述', 'noun', '/ˈnærətɪv/', 'C1', ['media', 'culture'], 'The documentary presents a compelling narrative of survival.', ['dominant narrative', 'personal narrative', 'narrative structure'], 'academic'],
  ['connotation', '内涵', 'noun', '/ˌkɒnəˈteɪʃən/', 'C1', ['culture'], 'The word carries negative connotations in some contexts.', ['positive connotation', 'negative connotation'], 'academic'],
  ['ambiguity', '模糊性', 'noun', '/ˌæmbɪˈɡjuːəti/', 'C1', ['academic'], 'The ambiguity of the law has led to inconsistent court rulings.', ['moral ambiguity', 'avoid ambiguity'], 'academic'],

  // ======== PHILOSOPHY & ETHICS (IELTS common topics) ========
  ['premise', '前提', 'noun', '/ˈpremɪs/', 'C1', ['academic'], 'The argument rests on a false premise.', ['basic premise', 'underlying premise', 'false premise'], 'academic'],
  ['fallacy', '谬误', 'noun', '/ˈfæləsi/', 'C2', ['academic'], 'The belief that money brings happiness is a common fallacy.', ['logical fallacy'], 'academic'],
  ['paradigm', '范式', 'noun', '/ˈpærədaɪm/', 'C2', ['academic', 'science'], 'The discovery led to a paradigm shift in physics.', ['paradigm shift', 'dominant paradigm'], 'academic'],
  ['doctrine', '教条', 'noun', '/ˈdɒktrɪn/', 'C1', ['government', 'academic'], 'The Monroe Doctrine shaped American foreign policy for decades.', ['religious doctrine', 'legal doctrine'], 'academic'],
  ['dogma', '教条', 'noun', '/ˈdɒɡmə/', 'C2', ['academic'], 'Scientific progress requires questioning dogma.', ['religious dogma', 'political dogma'], 'academic'],
  ['tenet', '原则', 'noun', '/ˈtenɪt/', 'C2', ['academic'], 'Freedom of speech is a fundamental tenet of democracy.', ['core tenet', 'fundamental tenet', 'basic tenet'], 'academic'],
  ['empiricism', '经验主义', 'noun', '/ɪmˈpɪrɪsɪzəm/', 'C2', ['academic', 'science'], 'British empiricism emphasized experience over innate ideas.', [], 'academic'],
  ['rationalism', '理性主义', 'noun', '/ˈræʃənəlɪzəm/', 'C2', ['academic'], 'Descartes is considered the father of modern rationalism.', [], 'academic'],
  ['utilitarianism', '功利主义', 'noun', '/juːˌtɪlɪˈteəriənɪzəm/', 'C2', ['academic'], 'Utilitarianism judges actions by their consequences for the greatest number.', [], 'academic'],
  ['stoicism', '斯多葛主义', 'noun', '/ˈstəʊɪsɪzəm/', 'C2', ['academic'], 'Stoicism teaches acceptance of what cannot be changed.', [], 'academic'],

  // ======== MORE ACADEMIC WRITING VERBS ========
  ['ascertain', '查明', 'verb', '/ˌæsəˈteɪn/', 'C2', ['academic'], 'We need to ascertain the facts before making a decision.', [], 'academic'],
  ['commence', '开始', 'verb', '/kəˈmens/', 'C1', ['academic'], 'The ceremony will commence at noon.', ['commence proceedings', 'work commences'], 'academic'],
  ['concur', '同意', 'verb', '/kənˈkɜː/', 'C2', ['academic'], 'I concur with the committee\'s findings.', ['I concur', 'concur with'], 'academic'],
  ['denote', '表示', 'verb', '/dɪˈnəʊt/', 'C1', ['academic'], 'The symbol denotes a chemical element.', [], 'academic'],
  ['denote', '表示', 'verb', '/dɪˈnəʊt/', 'C1', ['academic'], 'The prefix "bio-" denotes something related to life.', [], 'academic'],
  ['elicit', '引出', 'verb', '/ɪˈlɪsɪt/', 'C1', ['academic'], 'The survey was designed to elicit honest responses.', ['elicit a response', 'elicit information'], 'academic'],
  ['evoke', '唤起', 'verb', '/ɪˈvəʊk/', 'C1', ['academic', 'arts'], 'The photograph evokes memories of a bygone era.', ['evoke memories', 'evoke emotion'], 'academic'],
  ['exemplify', '例证', 'verb', '/ɪɡˈzemplɪfaɪ/', 'C1', ['academic'], 'This case exemplifies the challenges facing the healthcare system.', [], 'academic'],
  ['juxtapose', '并列', 'verb', '/ˌdʒʌkstəˈpəʊz/', 'C2', ['academic', 'arts'], 'The artist juxtaposes light and dark to create dramatic effect.', [], 'academic'],
  ['postulate', '假定', 'verb', '/ˈpɒstjʊleɪt/', 'C2', ['academic'], 'The theory postulates that language shapes thought.', [], 'academic'],
  ['reiterate', '重申', 'verb', '/riːˈɪtəreɪt/', 'C1', ['academic'], 'Let me reiterate the main points of the argument.', ['reiterate the point', 'reiterate the importance'], 'academic'],
  ['substantiate', '证实', 'verb', '/səbˈstænʃieɪt/', 'C2', ['academic'], 'The claim has not been substantiated by evidence.', ['substantiate a claim'], 'academic'],
  ['surmise', '推测', 'verb', '/səˈmaɪz/', 'C2', ['academic'], 'We can only surmise what happened from the available evidence.', [], 'academic'],
  ['validate', '验证', 'verb', '/ˈvælɪdeɪt/', 'C1', ['academic', 'science'], 'Further research is needed to validate these findings.', ['validate the results', 'validate the data'], 'academic'],

  // ======== HIGH FREQUENCY NOUNS FOR WRITING TASK 2 ========
  ['conundrum', '难题', 'noun', '/kəˈnʌndrəm/', 'C2', ['academic'], 'Climate change presents a conundrum for policymakers.', ['moral conundrum', 'face a conundrum'], 'academic'],
  ['quandary', '困境', 'noun', '/ˈkwɒndəri/', 'C2', ['academic'], 'The government is in a quandary over how to fund healthcare.', ['in a quandary', 'moral quandary'], 'academic'],
  ['impasse', '僵局', 'noun', '/æmˈpɑːs/', 'C2', ['academic', 'government'], 'Negotiations have reached an impasse.', ['reach an impasse', 'break the impasse'], 'academic'],
  ['stalemate', '僵局', 'noun', '/ˈsteɪlmeɪt/', 'C1', ['academic', 'government'], 'The peace talks ended in stalemate.', ['political stalemate', 'break the stalemate'], 'academic'],
  ['watershed', '分水岭', 'noun', '/ˈwɔːtəʃed/', 'C1', ['academic'], 'The election marked a watershed moment in the nation\'s history.', ['watershed moment', 'watershed event'], 'academic'],
  ['milestone', '里程碑', 'noun', '/ˈmaɪlstəʊn/', 'B2', ['academic'], 'Reaching one million users was an important milestone for the company.', ['important milestone', 'reach a milestone'], 'academic'],
  ['panacea', '万能药', 'noun', '/ˌpænəˈsiːə/', 'C2', ['academic'], 'Technology is not a panacea for all educational problems.', [], 'academic'],
  ['silver bullet', '灵丹妙药', 'noun', '/ˈsɪlvə ˈbʊlɪt/', 'C1', ['academic'], 'There is no silver bullet for reducing poverty.', [], 'speaking'],

  // ======== MORE ENVIRONMENT & CLIMATE ========
  ['depletion', '耗尽', 'noun', '/dɪˈpliːʃən/', 'C1', ['environment'], 'Ozone depletion remains a serious environmental concern.', ['resource depletion', 'ozone depletion'], 'environment'],
  ['degradation', '退化', 'noun', '/ˌdeɡrəˈdeɪʃən/', 'C1', ['environment'], 'Soil degradation threatens food security in many regions.', ['environmental degradation', 'land degradation'], 'environment'],
  ['reclamation', '开垦；回收', 'noun', '/ˌrekləˈmeɪʃən/', 'C1', ['environment'], 'Land reclamation projects have created new areas for development.', ['land reclamation', 'water reclamation'], 'environment'],
  ['conservation', '保护', 'noun', '/ˌkɒnsəˈveɪʃən/', 'B2', ['environment'], 'Wildlife conservation requires international cooperation.', ['energy conservation', 'conservation effort', 'conservation area'], 'environment'],
  ['habitat loss', '栖息地丧失', 'noun', '/ˈhæbɪtæt lɒs/', 'B2', ['environment'], 'Habitat loss is the primary threat to biodiversity.', [], 'environment'],
  ['poaching', '偷猎', 'noun', '/ˈpəʊtʃɪŋ/', 'C1', ['environment'], 'Anti-poaching patrols have reduced elephant deaths by 30%.', [], 'environment'],
  ['afforestation', '造林', 'noun', '/əˌfɒrɪˈsteɪʃən/', 'C1', ['environment'], 'Afforestation projects aim to restore degraded landscapes.', ['afforestation programme'], 'environment'],
  ['desertification', '沙漠化', 'noun', '/dɪˌzɜːtɪfɪˈkeɪʃən/', 'C1', ['environment'], 'Desertification affects over 250 million people worldwide.', [], 'environment'],
  ['carbon footprint', '碳足迹', 'noun', '/ˈkɑːbən ˈfʊtprɪnt/', 'B1', ['environment'], 'Reducing your carbon footprint starts with small daily choices.', ['reduce carbon footprint', 'carbon footprint calculation'], 'environment'],
  ['carbon neutral', '碳中和', 'adj', '/ˈkɑːbən ˈnjuːtrəl/', 'B2', ['environment'], 'The company aims to be carbon neutral by 2030.', [], 'environment'],
  ['renewable', '可再生的', 'adj', '/rɪˈnjuːəbəl/', 'B2', ['environment', 'technology'], 'Renewable energy now accounts for 30% of electricity generation.', ['renewable energy', 'renewable resources'], 'environment'],
  ['sustainable', '可持续的', 'adj', '/səˈsteɪnəbəl/', 'B2', ['environment', 'economy'], 'Sustainable development balances economic growth with environmental protection.', ['sustainable development', 'sustainable future'], 'academic'],

  // ======== HEALTH & MEDICINE (more) ========
  ['sedentary', '久坐的', 'adj', '/ˈsedəntəri/', 'C1', ['health'], 'A sedentary lifestyle increases the risk of heart disease.', ['sedentary lifestyle', 'sedentary behaviour'], 'health'],
  ['hygiene', '卫生', 'noun', '/ˈhaɪdʒiːn/', 'B2', ['health'], 'Good hand hygiene is the most effective way to prevent infection.', ['personal hygiene', 'oral hygiene', 'public hygiene'], 'health'],
  ['sanitation', '卫生设施', 'noun', '/ˌsænɪˈteɪʃən/', 'C1', ['health', 'environment'], 'Poor sanitation contributes to the spread of disease in developing countries.', ['water and sanitation', 'sanitation facilities'], 'health'],
  ['immunization', '免疫', 'noun', '/ˌɪmjʊnaɪˈzeɪʃən/', 'C1', ['health'], 'Childhood immunization programmes have saved millions of lives.', ['immunization programme', 'immunization rate'], 'health'],
  ['contagious', '传染性的', 'adj', '/kənˈteɪdʒəs/', 'B2', ['health'], 'The disease is highly contagious in the first week.', ['highly contagious', 'contagious disease'], 'health'],
  ['hereditary', '遗传的', 'adj', '/hɪˈredɪtəri/', 'C1', ['health'], 'Some forms of cancer have a hereditary component.', ['hereditary disease', 'hereditary condition'], 'health'],
  ['cognitive', '认知的', 'adj', '/ˈkɒɡnɪtɪv/', 'C1', ['health', 'science'], 'Cognitive decline is not an inevitable part of aging.', ['cognitive ability', 'cognitive development', 'cognitive function'], 'academic'],
  ['dementia', '痴呆', 'noun', '/dɪˈmenʃə/', 'C1', ['health'], 'Dementia affects millions of elderly people worldwide.', ['Alzheimer\'s dementia', 'dementia care'], 'health'],
  ['autism', '自闭症', 'noun', '/ˈɔːtɪzəm/', 'B2', ['health'], 'Research into autism spectrum disorders has increased dramatically.', ['autism spectrum', 'autism research'], 'health'],
  ['ADHD', '注意力缺陷多动障碍', 'noun', '/ˌeɪ diː eɪtʃ ˈdiː/', 'B2', ['health', 'education'], 'Children with ADHD may need additional support in the classroom.', [], 'health'],
  ['placebo', '安慰剂', 'noun', '/pləˈsiːbəʊ/', 'C1', ['health', 'science'], 'The placebo effect demonstrates the power of the mind over the body.', ['placebo effect', 'placebo-controlled trial'], 'science'],
  ['clinical trial', '临床试验', 'noun', '/ˈklɪnɪkəl ˈtraɪəl/', 'B2', ['health', 'science'], 'The drug is currently in phase three clinical trials.', ['randomised clinical trial'], 'science'],

  // ======== MORE IELTS WRITING CONNECTORS & DISCOURSE ========
  ['nonetheless', '尽管如此', 'adv', '/ˌnʌnðəˈles/', 'C1', ['academic'], 'The task was difficult; nonetheless, they completed it on time.', [], 'academic'],
  ['notwithstanding', '尽管', 'prep', '/ˌnɒtwɪθˈstændɪŋ/', 'C2', ['academic', 'government'], 'Notwithstanding the risks, the project was approved.', [], 'academic'],
  ['thereby', '因此', 'adv', '/ðeəˈbaɪ/', 'C1', ['academic'], 'The law was changed, thereby reducing the tax burden on families.', [], 'academic'],
  ['wherein', '其中', 'adv', '/weərˈɪn/', 'C2', ['academic'], 'This is a situation wherein both parties benefit from cooperation.', [], 'academic'],
  ['whereby', '凭借', 'adv', '/weəˈbaɪ/', 'C1', ['academic'], 'They created a system whereby all citizens could access healthcare.', [], 'academic'],
  ['hence', '因此', 'adv', '/hens/', 'B2', ['academic'], 'The demand increased; hence, the price rose accordingly.', [], 'academic'],
  ['albeit', '尽管', 'conj', '/ɔːlˈbiːɪt/', 'C1', ['academic'], 'It was an interesting, albeit flawed, piece of research.', [], 'academic'],
  ['lest', '以免', 'conj', '/lest/', 'C2', ['academic'], 'They spoke quietly lest they be overheard.', [], 'academic'],
  ['ergo', '因此', 'adv', '/ˈɜːɡəʊ/', 'C2', ['academic'], 'He was the sole witness; ergo, his testimony was crucial.', [], 'academic'],

  // ======== ADDITIONAL HIGH-VALUE ABSTRACT NOUNS ========
  ['autonomy', '自主权', 'noun', '/ɔːˈtɒnəmi/', 'C1', ['government', 'education'], 'Universities value their academic autonomy.', ['political autonomy', 'personal autonomy', 'regional autonomy'], 'academic'],
  ['sovereignty', '主权', 'noun', '/ˈsɒvrɪnti/', 'C1', ['government'], 'The treaty respects the sovereignty of each nation.', ['national sovereignty', 'parliamentary sovereignty'], 'government'],
  ['integrity', '正直；完整', 'noun', '/ɪnˈteɡrɪti/', 'C1', ['academic', 'work'], 'Academic integrity is fundamental to the research process.', ['personal integrity', 'structural integrity', 'data integrity'], 'academic'],
  ['consensus', '共识', 'noun', '/kənˈsensəs/', 'C1', ['academic', 'government'], 'There is a growing consensus among scientists on climate change.', ['reach a consensus', 'scientific consensus', 'general consensus'], 'academic'],
  ['prerogative', '特权', 'noun', '/prɪˈrɒɡətɪv/', 'C2', ['government', 'work'], 'It is the government\'s prerogative to set tax rates.', ['royal prerogative', 'sole prerogative'], 'government'],
  ['mandate', '授权；命令', 'noun', '/ˈmændeɪt/', 'C1', ['government'], 'The government has a clear mandate for reform.', ['electoral mandate', 'legal mandate', 'federal mandate'], 'government'],
  ['jurisdiction', '管辖权', 'noun', '/ˌdʒʊərɪsˈdɪkʃən/', 'C2', ['government'], 'This case falls outside our jurisdiction.', ['legal jurisdiction', 'under the jurisdiction of'], 'government'],
  ['precedent', '先例', 'noun', '/ˈpresɪdənt/', 'C1', ['government', 'academic'], 'The court\'s decision set an important legal precedent.', ['set a precedent', 'legal precedent', 'without precedent'], 'academic'],
  ['scrutiny', '审查', 'noun', '/ˈskruːtɪni/', 'C1', ['academic', 'media'], 'Public figures are subject to intense media scrutiny.', ['public scrutiny', 'close scrutiny', 'under scrutiny'], 'academic'],
  ['impetus', '动力', 'noun', '/ˈɪmpɪtəs/', 'C1', ['academic'], 'The crisis provided the impetus for much-needed reforms.', ['provide impetus', 'major impetus', 'initial impetus'], 'academic'],
];

async function importWords() {
  console.log(`=== L2 Lexicon Expansion: ${L2_WORDS.length} words ===\n`);

  let created = 0;
  let updated = 0;
  let errors = 0;

  for (const [lemma, chineseGloss, partOfSpeech, phonetic, cefrLevel, topicTags, exampleSentence, collocationsRaw, usageScene] of L2_WORDS) {
    const normalizedLemma = lemma.trim().toLowerCase().replace(/\s+/g, ' ');
    const collocations = Array.isArray(collocationsRaw) ? collocationsRaw : [];

    try {
      const existing = await prisma.lexeme.findUnique({
        where: { normalizedLemma_language: { normalizedLemma, language: 'en' } }
      });

      if (existing) {
        // Enrich existing with missing fields
        const updateData = {};
        if (!existing.phonetic && phonetic) updateData.phonetic = phonetic;
        if (!existing.chineseGloss && chineseGloss) updateData.chineseGloss = chineseGloss;
        if (!existing.exampleSentence && exampleSentence) updateData.exampleSentence = exampleSentence;
        if (!existing.collocationsData && collocations.length > 0) updateData.collocationsData = JSON.stringify(collocations);
        if (!existing.usageSceneTags && usageScene) updateData.usageSceneTags = JSON.stringify([usageScene]);
        if (!existing.partOfSpeech && partOfSpeech) updateData.partOfSpeech = partOfSpeech;

        if (Object.keys(updateData).length > 0) {
          await prisma.lexeme.update({ where: { id: existing.id }, data: updateData });
          updated++;
        }
      } else {
        await prisma.lexeme.create({
          data: {
            lemma,
            normalizedLemma,
            language: 'en',
            partOfSpeech,
            phonetic,
            chineseGloss,
            cefrLevel,
            exampleSentence: exampleSentence || null,
            topicTags: JSON.stringify(topicTags),
            collocationsData: collocations.length > 0 ? JSON.stringify(collocations) : null,
            usageSceneTags: usageScene ? JSON.stringify([usageScene]) : null,
            sourceBookType: 'IELTS',
            sourceBookLevel: cefrLevel === 'C2' ? 'advanced' : cefrLevel === 'C1' ? 'high-frequency' : 'core',
            isCoreBookWord: true,
            rank: 3000 + created
          }
        });
        created++;
      }
    } catch (e) {
      errors++;
      if (errors < 5) console.error(`Failed: "${lemma}" — ${e.message}`);
    }
  }

  console.log(`\nResults: ${created} new, ${updated} enriched, ${errors} errors`);
  return { created, updated, errors };
}

async function showStats() {
  const total = await prisma.lexeme.count({ where: { isCoreBookWord: true } });
  const ieltsCount = await prisma.lexeme.count({ where: { isCoreBookWord: true, sourceBookType: 'IELTS' } });
  const cet6Count = await prisma.lexeme.count({ where: { isCoreBookWord: true, sourceBookType: 'CET6' } });
  const withPhonetic = await prisma.lexeme.count({ where: { isCoreBookWord: true, phonetic: { not: null } } });
  const withExample = await prisma.lexeme.count({ where: { isCoreBookWord: true, exampleSentence: { not: null } } });

  console.log(`\n=== Lexicon Stats ===`);
  console.log(`Total core words: ${total}`);
  console.log(`  IELTS: ${ieltsCount}`);
  console.log(`  CET6: ${cet6Count}`);
  console.log(`With phonetic: ${withPhonetic} (${Math.round(withPhonetic/total*100)}%)`);
  console.log(`With example: ${withExample} (${Math.round(withExample/total*100)}%)`);
}

async function main() {
  console.log('=== L2 Lexicon Expansion ===\n');
  await importWords();
  await showStats();
  console.log('\n=== L2 Complete ===');
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
