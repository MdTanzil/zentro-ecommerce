/**
 * Bangladesh address reference data: all 64 districts (zila) with their
 * division and thana/upazila suggestions, plus Dhaka city areas/thanas.
 * Suggestions only — every field also accepts free text.
 */

export type DeliveryZone = "INSIDE_DHAKA" | "OUTSIDE_DHAKA";

export interface BdAddress {
  zone: DeliveryZone;
  /** Full address line (house, road, village, landmark). */
  address: string;
  /** Inside Dhaka: area/thana. Outside Dhaka: thana/upazila. */
  area: string;
  /** District (zila). "Dhaka" when inside Dhaka. */
  district: string;
  postalCode: string;
}

export const emptyBdAddress: BdAddress = {
  zone: "INSIDE_DHAKA",
  address: "",
  area: "",
  district: "Dhaka",
  postalCode: "",
};

export const DHAKA_AREAS = [
  "Adabor", "Aftabnagar", "Agargaon", "Azimpur", "Badda", "Banani", "Banglamotor",
  "Baridhara", "Bashabo", "Bashundhara R/A", "Bhatara", "Cantonment", "Chawkbazar",
  "Demra", "Dhanmondi", "DIT Road", "Elephant Road", "Farmgate", "Gabtoli", "Gendaria",
  "Green Road", "Gulistan", "Gulshan", "Hazaribagh", "Jatrabari", "Kafrul", "Kakrail",
  "Kalabagan", "Kamrangirchar", "Karwan Bazar", "Khilgaon", "Khilkhet", "Kotwali",
  "Lalbagh", "Lalmatia", "Malibagh", "Mirpur", "Mirpur DOHS", "Mohakhali", "Mohammadpur",
  "Motijheel", "Mugda", "New Market", "Niketan", "Nikunja", "Old Dhaka", "Pallabi",
  "Panthapath", "Paltan", "Rampura", "Rayer Bazar", "Sabujbagh", "Segunbagicha",
  "Shahbagh", "Shahjahanpur", "Shantinagar", "Shaymoli", "Sher-e-Bangla Nagar",
  "Sutrapur", "Tejgaon", "Uttara", "Wari",
];

// [district, division, upazilas]
const RAW: [string, string, string][] = [
  // Dhaka division (13)
  ["Dhaka", "Dhaka", "Dhamrai|Savar|Keraniganj|Nawabganj|Dohar"],
  ["Faridpur", "Dhaka", "Faridpur Sadar|Boalmari|Alfadanga|Bhanga|Charbhadrasan|Madhukhali|Nagarkanda|Sadarpur|Saltha"],
  ["Gazipur", "Dhaka", "Gazipur Sadar|Kaliakair|Kaliganj|Kapasia|Sreepur"],
  ["Gopalganj", "Dhaka", "Gopalganj Sadar|Kashiani|Kotalipara|Muksudpur|Tungipara"],
  ["Kishoreganj", "Dhaka", "Kishoreganj Sadar|Austagram|Bajitpur|Bhairab|Hossainpur|Itna|Karimganj|Katiadi|Kuliarchar|Mithamain|Nikli|Pakundia|Tarail"],
  ["Madaripur", "Dhaka", "Madaripur Sadar|Kalkini|Rajoir|Shibchar"],
  ["Manikganj", "Dhaka", "Manikganj Sadar|Daulatpur|Ghior|Harirampur|Saturia|Shibalaya|Singair"],
  ["Munshiganj", "Dhaka", "Munshiganj Sadar|Gazaria|Lohajang|Sirajdikhan|Sreenagar|Tongibari"],
  ["Narayanganj", "Dhaka", "Narayanganj Sadar|Araihazar|Bandar|Rupganj|Sonargaon"],
  ["Narsingdi", "Dhaka", "Narsingdi Sadar|Belabo|Manohardi|Palash|Raipura|Shibpur"],
  ["Rajbari", "Dhaka", "Rajbari Sadar|Baliakandi|Goalanda|Kalukhali|Pangsha"],
  ["Shariatpur", "Dhaka", "Shariatpur Sadar|Bhedarganj|Damudya|Gosairhat|Naria|Zajira"],
  ["Tangail", "Dhaka", "Tangail Sadar|Basail|Bhuapur|Delduar|Dhanbari|Ghatail|Gopalpur|Kalihati|Madhupur|Mirzapur|Nagarpur|Sakhipur"],
  // Chattogram division (11)
  ["Bandarban", "Chattogram", "Bandarban Sadar|Alikadam|Lama|Naikhongchhari|Rowangchhari|Ruma|Thanchi"],
  ["Brahmanbaria", "Chattogram", "Brahmanbaria Sadar|Akhaura|Ashuganj|Bancharampur|Bijoynagar|Kasba|Nabinagar|Nasirnagar|Sarail"],
  ["Chandpur", "Chattogram", "Chandpur Sadar|Faridganj|Haimchar|Hajiganj|Kachua|Matlab Dakshin|Matlab Uttar|Shahrasti"],
  ["Chattogram", "Chattogram", "Anwara|Banshkhali|Boalkhali|Chandanaish|Fatikchhari|Hathazari|Lohagara|Mirsharai|Patiya|Rangunia|Raozan|Sandwip|Satkania|Sitakunda|Karnaphuli"],
  ["Cumilla", "Chattogram", "Cumilla Sadar|Barura|Brahmanpara|Burichang|Chandina|Chauddagram|Daudkandi|Debidwar|Homna|Laksam|Manoharganj|Meghna|Monohorgonj|Muradnagar|Nangalkot|Titas|Adarsha Sadar"],
  ["Cox's Bazar", "Chattogram", "Cox's Bazar Sadar|Chakaria|Kutubdia|Maheshkhali|Pekua|Ramu|Teknaf|Ukhia"],
  ["Feni", "Chattogram", "Feni Sadar|Chhagalnaiya|Daganbhuiyan|Parshuram|Sonagazi|Fulgazi"],
  ["Khagrachhari", "Chattogram", "Khagrachhari Sadar|Dighinala|Guimara|Lakshmichhari|Mahalchhari|Manikchhari|Matiranga|Panchhari|Ramgarh"],
  ["Lakshmipur", "Chattogram", "Lakshmipur Sadar|Kamalnagar|Raipur|Ramganj|Ramgati"],
  ["Noakhali", "Chattogram", "Noakhali Sadar|Begumganj|Chatkhil|Companiganj|Hatiya|Kabirhat|Senbagh|Sonaimuri|Subarnachar"],
  ["Rangamati", "Chattogram", "Rangamati Sadar|Baghaichhari|Barkal|Belaichhari|Juraichhari|Kaptai|Kawkhali|Langadu|Naniarchar|Rajasthali"],
  // Khulna division (10)
  ["Bagerhat", "Khulna", "Bagerhat Sadar|Chitalmari|Fakirhat|Kachua|Mollahat|Mongla|Morrelganj|Rampal|Sarankhola"],
  ["Chuadanga", "Khulna", "Chuadanga Sadar|Alamdanga|Damurhuda|Jibannagar"],
  ["Jashore", "Khulna", "Jashore Sadar|Abhaynagar|Bagherpara|Chaugachha|Jhikargachha|Keshabpur|Manirampur|Sharsha"],
  ["Jhenaidah", "Khulna", "Jhenaidah Sadar|Harinakunda|Kaliganj|Kotchandpur|Maheshpur|Shailkupa"],
  ["Khulna", "Khulna", "Batiaghata|Dacope|Dighalia|Dumuria|Koyra|Paikgachha|Phultala|Rupsa|Terokhada"],
  ["Kushtia", "Khulna", "Kushtia Sadar|Bheramara|Daulatpur|Khoksa|Kumarkhali|Mirpur"],
  ["Magura", "Khulna", "Magura Sadar|Mohammadpur|Shalikha|Sreepur"],
  ["Meherpur", "Khulna", "Meherpur Sadar|Gangni|Mujibnagar"],
  ["Narail", "Khulna", "Narail Sadar|Kalia|Lohagara"],
  ["Satkhira", "Khulna", "Satkhira Sadar|Assasuni|Debhata|Kalaroa|Kaliganj|Shyamnagar|Tala"],
  // Rajshahi division (8)
  ["Bogura", "Rajshahi", "Bogura Sadar|Adamdighi|Dhunat|Dhupchanchia|Gabtali|Kahaloo|Nandigram|Sariakandi|Shajahanpur|Sherpur|Shibganj|Sonatala"],
  ["Joypurhat", "Rajshahi", "Joypurhat Sadar|Akkelpur|Kalai|Khetlal|Panchbibi"],
  ["Naogaon", "Rajshahi", "Naogaon Sadar|Atrai|Badalgachhi|Dhamoirhat|Manda|Mahadevpur|Niamatpur|Patnitala|Porsha|Raninagar|Sapahar"],
  ["Natore", "Rajshahi", "Natore Sadar|Bagatipara|Baraigram|Gurudaspur|Lalpur|Singra|Naldanga"],
  ["Chapainawabganj", "Rajshahi", "Chapainawabganj Sadar|Bholahat|Gomastapur|Nachole|Shibganj"],
  ["Pabna", "Rajshahi", "Pabna Sadar|Atgharia|Bera|Bhangura|Chatmohar|Faridpur|Ishwardi|Santhia|Sujanagar"],
  ["Rajshahi", "Rajshahi", "Bagha|Bagmara|Charghat|Durgapur|Godagari|Mohanpur|Paba|Puthia|Tanore"],
  ["Sirajganj", "Rajshahi", "Sirajganj Sadar|Belkuchi|Chauhali|Kamarkhand|Kazipur|Raiganj|Shahjadpur|Tarash|Ullapara"],
  // Rangpur division (8)
  ["Dinajpur", "Rangpur", "Dinajpur Sadar|Birampur|Birganj|Biral|Bochaganj|Chirirbandar|Phulbari|Ghoraghat|Hakimpur|Kaharole|Khansama|Nawabganj|Parbatipur"],
  ["Gaibandha", "Rangpur", "Gaibandha Sadar|Fulchhari|Gobindaganj|Palashbari|Sadullapur|Saghata|Sundarganj"],
  ["Kurigram", "Rangpur", "Kurigram Sadar|Bhurungamari|Char Rajibpur|Chilmari|Nageshwari|Phulbari|Rajarhat|Raomari|Ulipur"],
  ["Lalmonirhat", "Rangpur", "Lalmonirhat Sadar|Aditmari|Hatibandha|Kaliganj|Patgram"],
  ["Nilphamari", "Rangpur", "Nilphamari Sadar|Dimla|Domar|Jaldhaka|Kishoreganj|Saidpur"],
  ["Panchagarh", "Rangpur", "Panchagarh Sadar|Atwari|Boda|Debiganj|Tetulia"],
  ["Rangpur", "Rangpur", "Rangpur Sadar|Badarganj|Gangachara|Kaunia|Mithapukur|Pirgachha|Pirganj|Taraganj"],
  ["Thakurgaon", "Rangpur", "Thakurgaon Sadar|Baliadangi|Haripur|Pirganj|Ranisankail"],
  // Barishal division (6)
  ["Barguna", "Barishal", "Barguna Sadar|Amtali|Bamna|Betagi|Patharghata|Taltali"],
  ["Barishal", "Barishal", "Barishal Sadar|Agailjhara|Babuganj|Bakerganj|Banaripara|Gaurnadi|Hizla|Mehendiganj|Muladi|Wazirpur"],
  ["Bhola", "Barishal", "Bhola Sadar|Borhanuddin|Char Fasson|Daulatkhan|Lalmohan|Manpura|Tazumuddin"],
  ["Jhalokati", "Barishal", "Jhalokati Sadar|Kathalia|Nalchity|Rajapur"],
  ["Patuakhali", "Barishal", "Patuakhali Sadar|Bauphal|Dashmina|Dumki|Galachipa|Kalapara|Mirzaganj|Rangabali"],
  ["Pirojpur", "Barishal", "Pirojpur Sadar|Bhandaria|Kawkhali|Mathbaria|Nazirpur|Nesarabad|Zianagar"],
  // Sylhet division (4)
  ["Habiganj", "Sylhet", "Habiganj Sadar|Ajmiriganj|Bahubal|Baniachong|Chunarughat|Lakhai|Madhabpur|Nabiganj|Sayestaganj"],
  ["Moulvibazar", "Sylhet", "Moulvibazar Sadar|Barlekha|Juri|Kamalganj|Kulaura|Rajnagar|Sreemangal"],
  ["Sunamganj", "Sylhet", "Sunamganj Sadar|Bishwamvarpur|Chhatak|Derai|Dharamapasha|Dowarabazar|Jagannathpur|Jamalganj|Shalla|Tahirpur"],
  ["Sylhet", "Sylhet", "Balaganj|Beanibazar|Bishwanath|Companiganj|Dakshin Surma|Fenchuganj|Golapganj|Gowainghat|Jaintiapur|Kanaighat|Osmani Nagar|Zakiganj"],
  // Mymensingh division (4)
  ["Jamalpur", "Mymensingh", "Jamalpur Sadar|Bakshiganj|Dewanganj|Islampur|Madarganj|Melandaha|Sarishabari"],
  ["Mymensingh", "Mymensingh", "Mymensingh Sadar|Bhaluka|Dhobaura|Fulbaria|Gaffargaon|Gauripur|Haluaghat|Ishwarganj|Muktagachha|Nandail|Phulpur|Trishal|Tarakanda"],
  ["Netrokona", "Mymensingh", "Netrokona Sadar|Atpara|Barhatta|Durgapur|Kalmakanda|Kendua|Khaliajuri|Madan|Mohanganj|Purbadhala"],
  ["Sherpur", "Mymensingh", "Sherpur Sadar|Jhenaigati|Nakla|Nalitabari|Sreebardi"],
];

export interface District {
  name: string;
  division: string;
  upazilas: string[];
}

export const DISTRICTS: District[] = RAW.map(([name, division, upazilas]) => ({
  name,
  division,
  upazilas: upazilas.split("|"),
}));

export function findDistrict(name: string): District | undefined {
  return DISTRICTS.find((d) => d.name.toLowerCase() === name.trim().toLowerCase());
}

export function zoneLabel(zone?: string): string {
  return zone === "OUTSIDE_DHAKA" ? "Outside Dhaka" : "Inside Dhaka";
}

/** Valid Bangladeshi mobile: 01 followed by 3-9 and 8 more digits (+880 optional). */
export function isValidBdPhone(phone: string): boolean {
  const digits = phone.replace(/[\s-]/g, "");
  return /^(\+880|880)?01[3-9]\d{8}$/.test(digits);
}
