/**
 * Sispak CBR knowledge base — ported verbatim from
 * github.com/Marfelcrisly/sispak-cbr-diagnosa-laptop
 *   database/seeders/MasterDataSeeder.php
 *
 * Indonesian (`id`) strings are the originals from the seeder.
 * English (`en`) strings are translations written for this portfolio.
 * Codes, fault→case mapping and symptom weights are unchanged.
 */

export type Lang = 'en' | 'id'
export type Localized = Readonly<Record<Lang, string>>
export type FaultCategory = 'hardware' | 'software'

export interface KbSymptom {
  readonly code: string
  readonly name: Localized
}

export interface KbFault {
  readonly code: string
  readonly category: FaultCategory
  readonly name: Localized
  readonly solution: Localized
}

/** A reference case: a fault plus the weighted symptoms that describe it. */
export interface KbCase {
  readonly code: string
  readonly fault: string
  /** [symptomCode, weight] pairs. Weights in the seed range from 2 to 5. */
  readonly symptoms: ReadonlyArray<readonly [string, number]>
}

export const faults: readonly KbFault[] = [
  {
    code: 'H1',
    category: 'hardware',
    name: { id: 'Baterai drop / tidak mengisi', en: 'Battery degraded / not charging' },
    solution: {
      id: 'Cek adaptor/charger, cek health baterai, kalibrasi baterai, pertimbangkan ganti baterai.',
      en: 'Check the adapter/charger, check battery health, calibrate the battery, consider replacing it.',
    },
  },
  {
    code: 'H2',
    category: 'hardware',
    name: { id: 'Charger/adapter bermasalah', en: 'Faulty charger / adapter' },
    solution: {
      id: 'Cek output adaptor, coba adaptor lain, cek port DC-in, hindari adaptor non-original.',
      en: 'Check the adapter output, try another adapter, inspect the DC-in port, avoid non-original adapters.',
    },
  },
  {
    code: 'H3',
    category: 'hardware',
    name: {
      id: 'Hard disk/SSD bermasalah (bad sector/health turun)',
      en: 'Failing HDD/SSD (bad sectors / declining health)',
    },
    solution: {
      id: 'Backup data segera, cek SMART/health, jalankan scan disk, pertimbangkan ganti HDD/SSD.',
      en: 'Back up data immediately, check SMART/health, run a disk scan, consider replacing the HDD/SSD.',
    },
  },
  {
    code: 'H4',
    category: 'hardware',
    name: { id: 'RAM bermasalah', en: 'Faulty RAM' },
    solution: {
      id: 'Reseat RAM, tes satu per satu, bersihkan slot, jalankan memory test, ganti RAM jika perlu.',
      en: 'Reseat the RAM, test modules one by one, clean the slots, run a memory test, replace if needed.',
    },
  },
  {
    code: 'H5',
    category: 'hardware',
    name: { id: 'Overheat (kipas/heatsink/pasta)', en: 'Overheating (fan / heatsink / thermal paste)' },
    solution: {
      id: 'Bersihkan kipas/heatsink, ganti thermal paste, pastikan airflow baik, gunakan cooling pad jika perlu.',
      en: 'Clean the fan/heatsink, replace the thermal paste, ensure good airflow, use a cooling pad if needed.',
    },
  },
  {
    code: 'H6',
    category: 'hardware',
    name: {
      id: 'Layar bermasalah (blank/flicker/backlight)',
      en: 'Display fault (blank / flicker / backlight)',
    },
    solution: {
      id: 'Cek kabel fleksibel, tes monitor eksternal, update driver GPU, cek panel/backlight.',
      en: 'Check the flex cable, test an external monitor, update the GPU driver, check the panel/backlight.',
    },
  },
  {
    code: 'H7',
    category: 'hardware',
    name: {
      id: 'Keyboard bermasalah (tombol mati/input sendiri)',
      en: 'Keyboard fault (dead keys / phantom input)',
    },
    solution: {
      id: 'Bersihkan keyboard, cek driver, test di safe mode, ganti keyboard jika kerusakan fisik.',
      en: 'Clean the keyboard, check drivers, test in safe mode, replace the keyboard if physically damaged.',
    },
  },
  {
    code: 'H8',
    category: 'hardware',
    name: {
      id: 'Mainboard bermasalah (short/konslet/tidak menyala)',
      en: 'Motherboard fault (short circuit / no power)',
    },
    solution: {
      id: 'Lepas power, cek short, servis komponen pada board oleh teknisi, kemungkinan penggantian board.',
      en: 'Disconnect power, check for shorts, have a technician service the board; it may need replacing.',
    },
  },
  {
    code: 'S1',
    category: 'software',
    name: { id: 'OS corrupt / gagal boot', en: 'Corrupted OS / boot failure' },
    solution: {
      id: 'Gunakan recovery/startup repair, cek boot order, reinstall OS bila perlu, cek storage untuk memastikan tidak rusak.',
      en: 'Use recovery/startup repair, check the boot order, reinstall the OS if needed, verify the storage is healthy.',
    },
  },
  {
    code: 'S2',
    category: 'software',
    name: { id: 'Terkena malware/virus berat', en: 'Severe malware / virus infection' },
    solution: {
      id: 'Scan antivirus offline, bersihkan malware, reset browser, pertimbangkan reinstall OS jika parah.',
      en: 'Run an offline antivirus scan, remove the malware, reset browsers, consider reinstalling the OS if severe.',
    },
  },
  {
    code: 'S3',
    category: 'software',
    name: { id: 'Driver bermasalah (VGA/WiFi/Audio)', en: 'Driver problem (GPU / Wi-Fi / audio)' },
    solution: {
      id: 'Reinstall/update driver resmi, rollback driver, update Windows, cek device manager.',
      en: 'Reinstall or update official drivers, roll back drivers, update Windows, check Device Manager.',
    },
  },
  {
    code: 'S4',
    category: 'software',
    name: {
      id: 'Lemot parah karena startup/service (tanpa kerusakan hardware)',
      en: 'Severe slowdown from startup apps / services (no hardware fault)',
    },
    solution: {
      id: 'Disable startup, uninstall aplikasi berat, bersihkan temporary, cek background service, update OS.',
      en: 'Disable startup items, uninstall heavy apps, clear temporary files, check background services, update the OS.',
    },
  },
  {
    code: 'S5',
    category: 'software',
    name: { id: 'Blue Screen (BSOD) sering', en: 'Frequent Blue Screen (BSOD)' },
    solution: {
      id: 'Cek driver, update OS, cek dump log, tes RAM dan storage karena BSOD bisa akibat hardware.',
      en: 'Check drivers, update the OS, read the dump logs, test RAM and storage — BSODs can be hardware-related.',
    },
  },
  {
    code: 'S6',
    category: 'software',
    name: { id: 'Storage penuh / sistem error low space', en: 'Full storage / low-space system errors' },
    solution: {
      id: 'Kosongkan space, cleanup disk, pindah data, uninstall aplikasi, aktifkan storage sense.',
      en: 'Free up space, run disk cleanup, move data elsewhere, uninstall apps, enable Storage Sense.',
    },
  },
  {
    code: 'S7',
    category: 'software',
    name: { id: 'Aplikasi sering crash / runtime error', en: 'Apps crash often / runtime errors' },
    solution: {
      id: 'Reinstall aplikasi, update dependency/runtime (VC++/.NET), scan file system, cek konflik driver.',
      en: 'Reinstall the app, update dependencies/runtimes (VC++/.NET), scan the file system, check for driver conflicts.',
    },
  },
  {
    code: 'S8',
    category: 'software',
    name: { id: 'WiFi/Network error karena konfigurasi', en: 'Wi-Fi / network errors from configuration' },
    solution: {
      id: 'Reset network, forget & reconnect WiFi, flush DNS, cek proxy/VPN, update driver jika perlu.',
      en: 'Reset the network, forget & reconnect Wi-Fi, flush DNS, check proxy/VPN, update drivers if needed.',
    },
  },
]

export const symptoms: readonly KbSymptom[] = [
  { code: 'G01', name: { id: 'Laptop tidak bisa masuk OS (gagal boot)', en: 'Can’t get into the OS (boot failure)' } },
  { code: 'G02', name: { id: 'Bootloop (restart terus)', en: 'Boot loop (keeps restarting)' } },
  { code: 'G03', name: { id: 'Muncul BSOD', en: 'Blue screen (BSOD) appears' } },
  { code: 'G04', name: { id: 'Lambat saat startup', en: 'Slow at startup' } },
  { code: 'G05', name: { id: 'Sering freeze/hang', en: 'Often freezes / hangs' } },
  { code: 'G06', name: { id: 'Aplikasi sering crash / not responding', en: 'Apps often crash / not responding' } },
  {
    code: 'G07',
    name: { id: 'Pop-up iklan/redirect aneh (indikasi malware)', en: 'Ad pop-ups / odd redirects (malware sign)' },
  },
  { code: 'G08', name: { id: 'Antivirus tidak bisa update/ter-disable', en: 'Antivirus can’t update / gets disabled' } },
  { code: 'G09', name: { id: 'Tidak bisa nyala sama sekali', en: 'Won’t power on at all' } },
  { code: 'G10', name: { id: 'Mati mendadak saat digunakan', en: 'Shuts down suddenly during use' } },
  {
    code: 'G11',
    name: { id: 'Baterai tidak mengisi (plugged in not charging)', en: 'Battery not charging (plugged in, not charging)' },
  },
  { code: 'G12', name: { id: 'Baterai cepat habis', en: 'Battery drains quickly' } },
  { code: 'G13', name: { id: 'Hanya bisa nyala jika charger terpasang', en: 'Only runs with the charger plugged in' } },
  {
    code: 'G14',
    name: { id: 'Bunyi aneh dari storage (klik-klik HDD)', en: 'Strange noises from storage (HDD clicking)' },
  },
  { code: 'G15', name: { id: 'Sering error disk / file corrupt', en: 'Frequent disk errors / corrupted files' } },
  { code: 'G16', name: { id: 'Kapasitas storage cepat penuh', en: 'Storage fills up quickly' } },
  {
    code: 'G17',
    name: { id: 'Sering error memory / aplikasi tiba-tiba close', en: 'Memory errors / apps suddenly close' },
  },
  { code: 'G18', name: { id: 'Sering restart saat multitasking', en: 'Restarts often while multitasking' } },
  { code: 'G19', name: { id: 'Laptop cepat panas', en: 'Gets hot quickly' } },
  { code: 'G20', name: { id: 'Kipas berisik terus', en: 'Fan is constantly loud' } },
  {
    code: 'G21',
    name: { id: 'Frame drop/performa turun saat ringan', en: 'Frame drops / poor performance under light load' },
  },
  { code: 'G22', name: { id: 'Layar blank tapi lampu power hidup', en: 'Blank screen, but the power light is on' } },
  { code: 'G23', name: { id: 'Layar berkedip/flicker/garis', en: 'Screen flickers / shows lines' } },
  { code: 'G24', name: { id: 'Brightness/backlight tidak normal (redup)', en: 'Dim / abnormal brightness or backlight' } },
  { code: 'G25', name: { id: 'Keyboard beberapa tombol tidak berfungsi', en: 'Some keyboard keys don’t work' } },
  { code: 'G26', name: { id: 'Keyboard mengetik sendiri', en: 'Keyboard types by itself' } },
  { code: 'G27', name: { id: 'WiFi tidak muncul/disable sendiri', en: 'Wi-Fi missing / disables itself' } },
  { code: 'G28', name: { id: 'WiFi sering putus', en: 'Wi-Fi drops frequently' } },
  { code: 'G29', name: { id: 'Suara tidak keluar (audio)', en: 'No sound (audio)' } },
  {
    code: 'G30',
    name: { id: 'Device manager tanda seru / driver error', en: 'Device Manager warning / driver error' },
  },
]

export const cases: readonly KbCase[] = [
  { code: 'C001', fault: 'H1', symptoms: [['G11', 5], ['G12', 4], ['G13', 5], ['G10', 3]] },
  { code: 'C002', fault: 'H2', symptoms: [['G13', 5], ['G11', 4], ['G09', 2]] },
  { code: 'C003', fault: 'H3', symptoms: [['G14', 5], ['G15', 5], ['G05', 3], ['G01', 2]] },
  { code: 'C004', fault: 'H3', symptoms: [['G15', 5], ['G05', 4], ['G04', 3], ['G01', 2]] },
  { code: 'C005', fault: 'H4', symptoms: [['G17', 5], ['G18', 5], ['G05', 3], ['G03', 2]] },
  { code: 'C006', fault: 'H5', symptoms: [['G19', 5], ['G20', 4], ['G21', 4], ['G10', 2]] },
  { code: 'C007', fault: 'H6', symptoms: [['G22', 5], ['G23', 4], ['G24', 3]] },
  { code: 'C008', fault: 'H7', symptoms: [['G25', 5], ['G26', 4]] },
  { code: 'C009', fault: 'H8', symptoms: [['G09', 5], ['G13', 3], ['G10', 4]] },
  { code: 'C010', fault: 'S1', symptoms: [['G01', 5], ['G02', 4], ['G15', 2]] },
  { code: 'C011', fault: 'S2', symptoms: [['G07', 5], ['G08', 4], ['G04', 3], ['G05', 2]] },
  { code: 'C012', fault: 'S3', symptoms: [['G30', 5], ['G29', 3], ['G27', 3], ['G21', 2]] },
  { code: 'C013', fault: 'S4', symptoms: [['G04', 5], ['G05', 3], ['G16', 2]] },
  { code: 'C014', fault: 'S5', symptoms: [['G03', 5], ['G18', 3], ['G17', 3], ['G30', 2]] },
  { code: 'C015', fault: 'S6', symptoms: [['G16', 5], ['G04', 3], ['G05', 2]] },
  { code: 'C016', fault: 'S7', symptoms: [['G06', 5], ['G05', 3], ['G30', 2]] },
  { code: 'C017', fault: 'S8', symptoms: [['G27', 5], ['G28', 4]] },
  { code: 'C018', fault: 'S5', symptoms: [['G03', 5], ['G05', 4], ['G15', 3]] },
  { code: 'C019', fault: 'H5', symptoms: [['G19', 5], ['G21', 4], ['G04', 3]] },
  { code: 'C020', fault: 'S3', symptoms: [['G27', 4], ['G30', 5], ['G28', 3]] },
]

/** Default similarity threshold — `cbr_settings.similarity_threshold` defaults to 70.00. */
export const DEFAULT_THRESHOLD = 70

const faultIndex = new Map(faults.map((f) => [f.code, f]))
const symptomIndex = new Map(symptoms.map((s) => [s.code, s]))

export function getFault(code: string): KbFault | undefined {
  return faultIndex.get(code)
}

export function getSymptom(code: string): KbSymptom | undefined {
  return symptomIndex.get(code)
}
