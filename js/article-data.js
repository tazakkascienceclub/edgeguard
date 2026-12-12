/* Struktur artikel (netral bahasa): urutan blok, persamaan, tabel numerik, referensi.
   Teks diambil dari kamus bahasa: L[lang].art[key]. Sel tabel berawalan "~" = kunci di L[lang].c */
(function () {
  var F = function (n, d) { return '<span class="frac"><span>' + n + '</span><span>' + d + '</span></span>'; };
  var EQ = {
    1: '%Unbalance = ' + F('max|X<sub>i</sub> − X<sub>avg</sub>|', 'X<sub>avg</sub>') + ' × 100%,&nbsp; X<sub>avg</sub> = ' + F('X<sub>R</sub> + X<sub>S</sub> + X<sub>T</sub>', '3'),
    2: 'I<sub>N</sub> ≈ √( I<sub>R</sub><sup>2</sup> + I<sub>S</sub><sup>2</sup> + I<sub>T</sub><sup>2</sup> − I<sub>R</sub>I<sub>S</sub> − I<sub>S</sub>I<sub>T</sub> − I<sub>T</sub>I<sub>R</sub> )',
    3: 'L<sub>k</sub> = α x̄<sub>k</sub> + (1 − α)(L<sub>k−1</sub> + b<sub>k−1</sub>),&nbsp; b<sub>k</sub> = β(L<sub>k</sub> − L<sub>k−1</sub>) + (1 − β) b<sub>k−1</sub>',
    4: 'x̄<sub>k+H</sub> = L<sub>k</sub> + H b<sub>k</sub>',
    5: 'e = ' + F('|x<sub>PZEM</sub> − x<sub>ref</sub>|', 'x<sub>ref</sub>') + ' × 100%',
    6: 'DR = ' + F('n<sub>detected</sub>', 'n<sub>trials</sub>') + ' × 100%,&nbsp; t<sub>lead</sub> = t<sub>crit</sub> − t<sub>early</sub>'
  };
  var S = [
    { id: 'abstract', blocks: [['h2', 'h_abs'], ['p', 'abs'], ['kw']] },
    { id: 'intro', blocks: [['h2', 'h_c1'], ['p', 'i1'], ['p', 'i2'], ['p', 'i3'], ['p', 'i4']] },
    { id: 'lit', blocks: [['h2', 'h_c2'],
      ['h3', 'h_l1'], ['p', 'l1a'], ['eq', 1], ['p', 'l1b'],
      ['h3', 'h_l2'], ['p', 'l2a'], ['p', 'l2b'],
      ['h3', 'h_l3'], ['p', 'l3'],
      ['h3', 'h_l4'], ['p', 'l4a'], ['tbl', 't1'], ['p', 'l4b']] },
    { id: 'method', blocks: [['h2', 'h_c3'],
      ['h3', 'h_m1'], ['p', 'm1'],
      ['h3', 'h_m2'], ['p', 'm2'], ['fig', 'fig1'],
      ['h3', 'h_m3'], ['p', 'm3'], ['tbl', 't2'], ['fig', 'fig2'],
      ['h3', 'h_m4'], ['p', 'm4'], ['fig', 'fig3'],
      ['h4', 'h_m4a'], ['p', 'm4a'], ['tbl', 't3'], ['p', 'm4a2'], ['eq', 2],
      ['h4', 'h_m4b'], ['p', 'm4b1'], ['eq', 3], ['eq', 4], ['p', 'm4b2'],
      ['h4', 'h_m4c'], ['p', 'm4c'],
      ['h4', 'h_m4d'], ['p', 'm4d'],
      ['h3', 'h_m5'], ['p', 'm5a'], ['p', 'm5b'],
      ['h3', 'h_m6'], ['p', 'm6a'], ['eq', 5], ['p', 'm6b'], ['eq', 6], ['p', 'm6c']] },
    { id: 'results', blocks: [['h2', 'h_c4'],
      ['h3', 'h_r1'], ['p', 'r1a'], ['tbl', 't4'], ['p', 'r1b'],
      ['h3', 'h_r2'], ['p', 'r2a'], ['tbl', 't5'], ['p', 'r2b'], ['fig', 'fig4'],
      ['h3', 'h_r3'], ['p', 'r3a'], ['tbl', 't6'], ['p', 'r3b'],
      ['h3', 'h_r4'], ['p', 'r4a'], ['tbl', 't7'], ['tbl', 't8'], ['p', 'r4b'], ['fig', 'fig5']] },
    { id: 'conclusion', blocks: [['h2', 'h_c5'], ['p', 'c1'], ['p', 'c2'], ['p', 'c3'], ['ul', 'c4']] },
    { id: 'refs', blocks: [['h2', 'h_ref'], ['refs']] }
  ];
  var TB = {
    t3: [['~undervoltage', 'V < 0.93 Vn (213.9 V)', 'V < 0.90 Vn (207.0 V)', 'SPLN 1:1995 [8]'],
      ['~overvoltage', 'V > 1.03 Vn (236.9 V)', 'V > 1.05 Vn (241.5 V)', 'SPLN 1:1995 [8]'],
      ['~phaseloss', '—', '~crit_pl', '~b_pzem'],
      ['~vunb', '> 1%', '> 3%', 'NEMA MG 1 [9]; ANSI C84.1 [11]'],
      ['~iunb', '> 10%', '> 20%', '~b_cons'],
      ['~overcurrent', 'I > 0.8 In', 'I > 1.0 In', '~b_breaker']],
    t4: [['R', 0.32, 0.61, 0.84, 1.92], ['S', 0.28, 0.55, 0.79, 1.78], ['T', 0.35, 0.66, 0.91, 2.05], ['~mean', 0.32, 0.61, 0.85, 1.92]],
    t5: [['~undervoltage', 10, 10, 100, '3.4 ± 0.3', '11.9'], ['~overvoltage', 10, 10, 100, '3.5 ± 0.4', '12.3'],
      ['~phaseloss', 10, 10, 100, '4.6 ± 0.5', '~sudden'], ['~vunb', 10, 10, 100, '3.6 ± 0.4', '10.8'],
      ['~iunb', 10, 9, 90, '3.8 ± 0.6', '11.5'], ['~overcurrent', 10, 10, 100, '3.4 ± 0.3', '12.6'],
      ['~total_mean', 60, 59, 98.3, '3.7 ± 0.6', '11.8']],
    t6: [[50, '~los', -62, -68, 100], [100, '~los', -74, -81, 100], [200, '~nlos', -93, -101, 99.8], ['≈350', '~nlos', -108, -116, '98.6–99.4']],
    t7: [['R', 208.4, 222.1, 234.6, 20.5, 61.2], ['S', 210.2, 224.3, 235.9, 15.1, 30.8], ['T', 211.0, 224.8, 237.8, 15.0, 30.4]],
    t8: [['~undervoltage', 9, 0, 3, '~rm_uv'], ['~overvoltage', 2, 0, 0, '~rm_ov'], ['~phaseloss', '—', 0, '—', '~rm_pl'],
      ['~vunb', 6, 0, 2, '~rm_vu'], ['~iunb', 27, 19, 11, '~rm_iu'], ['~overcurrent', 8, 0, 4, '~rm_oc']]
  };
  var REFS = [
    'IEEE, IEEE Recommended Practice for Monitoring Electric Power Quality, IEEE Std 1159-2019, IEEE, 2019.',
    'L.F. Abbas, R.E. Ahmed, O.N. Mahmmoud, K.S. Gaeid, and H.B. Mokhlis, Single phasing effects on the behavior of three-phase induction motor, Tikrit Journal of Engineering Sciences, 30 (2023) 11–18.',
    'A. Pratama, A.A.N. Amrita, and D.C. Khrisne, Rancang bangun sistem monitoring listrik tiga fasa berbasis wireless sensor network menggunakan LoRa Ra-02 SX1278 [Design of a three-phase electrical monitoring system based on a wireless sensor network using LoRa Ra-02 SX1278], Majalah Ilmiah Teknologi Elektro, 20 (2021) 351–360.',
    'M. Zainal, H. Piter, and A.M. Syafar, Sistem monitoring dan kendali tegangan 3 phase pompa air PDAM berbasis ESP32 [ESP32-based three-phase voltage monitoring and control system for PDAM water pumps], Jurnal Sintaks Logika, 5 (2025) 286–296.',
    'U. Amri and M. Yuhendri, Remote monitoring of three-phase motor performance through Internet of Things integration with PZEM004T, Journal of Industrial Automation and Electrical Engineering, 2 (2025) 137–143.',
    'A.-M. Rujoi, A.-G. Nan, and C.Z. Kertész, Remote monitoring system for a three-phase electric power grid, Proceedings of the 2021 International Aegean Conference on Electrical Machines and Power Electronics (ACEMP) & International Conference on Optimization of Electrical and Electronic Equipment (OPTIM), IEEE (2021) 461–466.',
    'A.M. Mappalotteng, M.Y. Mappeasse, M. Irfan, and D. Triantini, Development of early warning system for 3-phase electric motor malfunction detection based on LoRa, Jurnal Media Elektrik, 22 (2025) 71–75.',
    'PT PLN (Persero), SPLN 1:1995 Tegangan-Tegangan Standar [Standard Voltages], PT PLN (Persero), 1995.',
    'National Electrical Manufacturers Association, NEMA MG 1-2016 Motors and Generators, NEMA, 2016.',
    'P. Pillay and M. Manyage, Definitions of voltage unbalance, IEEE Power Engineering Review, 21 (2001) 50–51.',
    'ANSI, ANSI C84.1-2020 Electric Power Systems and Equipment—Voltage Ratings (60 Hz), NEMA, 2020.',
    'P. Sethi and S.R. Sarangi, Internet of Things: Architectures, protocols, and applications, Journal of Electrical and Computer Engineering, 2017 (2017) 9324035.',
    'W. Shi, J. Cao, Q. Zhang, Y. Li, and L. Xu, Edge computing: Vision and challenges, IEEE Internet of Things Journal, 3 (2016) 637–646.',
    'Espressif Systems, ESP32-C3 Series Datasheet, Espressif Systems.',
    'A. Augustin, J. Yi, T. Clausen, and W.M. Townsley, A study of LoRa: Long range & low power networks for the Internet of Things, Sensors, 16 (2016) 1466.',
    'K. Mekki, E. Bajic, F. Chaxel, and F. Meyer, A comparative study of LPWAN technologies for large-scale IoT deployment, ICT Express, 5 (2019) 1–7.',
    'Ministry of Communication and Information Technology of the Republic of Indonesia, Regulation of the Minister of Communication and Information Technology No. 2 of 2023 on the Use of Radio Frequency Spectrum Based on Class Licenses, 2023.',
    'Directorate General of Resources and Equipment of Post and Informatics (SDPPI), Decree of the Director General of SDPPI No. 260 of 2024 on Technical Standards for Short Range Device Telecommunication Equipment, 2024.',
    'Chengdu Ebyte Electronic Technology Co., Ltd., E220-400T22D User Manual: LLCC68 433/470 MHz 22 dBm LoRa Wireless Module, Ebyte.',
    'Innovators Guru, PZEM-004T V3.0 User Manual, Innovators Guru.',
    'F. Petropoulos et al., Forecasting: theory and practice, International Journal of Forecasting, 38 (2022) 705–871.',
    'I.S. Triantafyllou and M. Ram, Nonparametric EWMA-type control charts for monitoring industrial processes: An overview, International Journal of Mathematical, Engineering and Management Sciences, 6 (2021) 708–751.'
  ];
  var FIGS = {
    fig1: [['assets/fig/fig1.jpg', 'Figure 1']],
    fig2: [['assets/fig/fig2a.jpg', 'Figure 2(a)'], ['assets/fig/fig2b_map.jpg', 'Figure 2(b)']],
    fig3: [['assets/fig/fig3.jpg', 'Figure 3']],
    fig4: [['assets/fig/fig4.jpg', 'Figure 4']],
    fig5: [['assets/fig/fig5.jpg', 'Figure 5']]
  };
  window.ARTDATA = { S: S, EQ: EQ, TB: TB, REFS: REFS, FIGS: FIGS, PAGES: 17 };
})();
