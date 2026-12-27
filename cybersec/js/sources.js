/* Read-more links for every lesson: standards, official guidance, classic papers, real incidents. */
(function(){
const W=(t,p)=>[t,'https://en.wikipedia.org/wiki/'+p,'Wikipedia'];
const OW=(t,p)=>['OWASP: '+t,'https://cheatsheetseries.owasp.org/cheatsheets/'+p+'_Cheat_Sheet.html','OWASP Cheat Sheet Series'];
const RFC=(n,t)=>[`RFC ${n}: ${t}`,`https://www.rfc-editor.org/rfc/rfc${n}`,'IETF'];
const PS=(t,p)=>[t,'https://portswigger.net/web-security/'+p,'PortSwigger Web Security Academy (free labs)'];
const MDN=(t,p)=>[t,'https://developer.mozilla.org/en-US/docs/'+p,'MDN Web Docs'];
const T10=['OWASP Top 10:2025','https://owasp.org/Top10/2025/','OWASP'];
const DBIR=['Data Breach Investigations Report 2026: key findings','https://www.verizon.com/about/news/breach-industry-wide-dbir-finds','Verizon, May 2026'];
const N63=['SP 800-63B-4: Authentication and Authenticator Management','https://pages.nist.gov/800-63-4/sp800-63b.html','NIST, 2025'];
const ATT=['MITRE ATT&CK','https://attack.mitre.org/','MITRE'];
const CSF=['Cybersecurity Framework 2.0','https://www.nist.gov/cyberframework','NIST'];
const SER=['Security Engineering (free book online)','https://www.cl.cam.ac.uk/~rja14/book.html','Ross Anderson, University of Cambridge'];
const CRY=['CryptoHack: learn cryptography by solving puzzles','https://cryptohack.org/','CryptoHack'];
const STOP=['StopRansomware guide','https://www.cisa.gov/stopransomware/ransomware-guide','CISA'];
ML.src={
 bits:[W('Byte','Byte'),W('ASCII','ASCII'),RFC(4648,'Base16, Base32 and Base64'),['CyberChef: encode and decode in the browser','https://gchq.github.io/CyberChef/','GCHQ']],
 programs:[W('Process (computing)','Process_(computing)'),W('Kernel (operating system)','Kernel_(operating_system)'),['Operating Systems: Three Easy Pieces (free book)','https://pages.cs.wisc.edu/~remzi/OSTEP/','Arpaci-Dusseau, University of Wisconsin']],
 networks:[W('Internet protocol suite','Internet_protocol_suite'),RFC(791,'Internet Protocol'),RFC(9293,'Transmission Control Protocol')],
 'web-request':[MDN('An overview of HTTP','Web/HTTP/Guides/Overview'),RFC(9110,'HTTP Semantics'),W('Domain Name System','Domain_Name_System')],
 cia:[W('Information security','Information_security'),CSF,SER],
 'threat-model':[['Threat Modeling Manifesto','https://www.threatmodelingmanifesto.org/','Shostack and others'],OW('Threat Modeling','Threat_Modeling'),W('STRIDE model','STRIDE_model')],
 risk:[['SP 800-30: Guide for Conducting Risk Assessments','https://csrc.nist.gov/pubs/sp/800/30/r1/final','NIST'],W('Annualized loss expectancy','Annualized_loss_expectancy'),CSF],
 'defense-depth':[W('Swiss cheese model','Swiss_cheese_model'),W('Defense in depth (computing)','Defense_in_depth_(computing)'),OW('Attack Surface Analysis','Attack_Surface_Analysis')],
 ciphers:[['Communication Theory of Secrecy Systems (1949)','https://doi.org/10.1002/j.1538-7305.1949.tb00928.x','Claude Shannon · Bell System Technical Journal'],W('Kerckhoffs’s principle','Kerckhoffs%27s_principle'),W('Frequency analysis','Frequency_analysis'),CRY],
 symmetric:[['FIPS 197: Advanced Encryption Standard','https://csrc.nist.gov/pubs/fips/197/final','NIST'],W('Block cipher mode of operation','Block_cipher_mode_of_operation'),RFC(8439,'ChaCha20 and Poly1305')],
 hashing:[['FIPS 180-4: Secure Hash Standard','https://csrc.nist.gov/pubs/fips/180-4/upd1/final','NIST'],['SHAttered: the first SHA-1 collision (2017)','https://shattered.io/','CWI Amsterdam and Google'],W('Birthday problem','Birthday_problem')],
 'key-exchange':[['New Directions in Cryptography (1976)','https://doi.org/10.1109/TIT.1976.1055638','Diffie & Hellman · IEEE'],W('Diffie–Hellman key exchange','Diffie%E2%80%93Hellman_key_exchange'),['FIPS 203: ML-KEM','https://csrc.nist.gov/pubs/fips/203/final','NIST, 2024']],
 signatures:[['A Method for Obtaining Digital Signatures and Public-Key Cryptosystems (1978)','https://doi.org/10.1145/359340.359342','Rivest, Shamir & Adleman'],RFC(5280,'X.509 certificates'),['How It Works','https://letsencrypt.org/how-it-works/','Let’s Encrypt']],
 tls:[RFC(8446,'TLS 1.3'),['The Illustrated TLS 1.3 Connection','https://tls13.xargs.org/','Michael Driscoll'],W('HTTP Strict Transport Security','HTTP_Strict_Transport_Security')],
 passwords:[N63,['Have I Been Pwned: check leaked accounts','https://haveibeenpwned.com/','Troy Hunt'],['Password strength (comic)','https://xkcd.com/936/','xkcd'],W('Diceware','Diceware')],
 'password-storage':[OW('Password Storage','Password_Storage'),RFC(9106,'Argon2'),['A Future-Adaptable Password Scheme (bcrypt, 1999)','https://www.usenix.org/legacy/events/usenix99/provos.html','Provos & Mazières · USENIX']],
 mfa:[RFC(6238,'TOTP: time-based one-time passwords'),['Passkeys','https://fidoalliance.org/passkeys/','FIDO Alliance'],['Web Authentication','https://www.w3.org/TR/webauthn-3/','W3C'],N63],
 sessions:[OW('Session Management','Session_Management'),OW('CSRF Prevention','Cross-Site_Request_Forgery_Prevention'),MDN('Using HTTP cookies','Web/HTTP/Guides/Cookies')],
 'access-control':[T10,OW('Authorization','Authorization'),PS('Access control vulnerabilities','access-control'),W('Principle of least privilege','Principle_of_least_privilege')],
 eavesdropping:[W('Man-in-the-middle attack','Man-in-the-middle_attack'),W('ARP spoofing','ARP_spoofing'),['Surveillance Self-Defense: choosing a VPN','https://ssd.eff.org/module/choosing-vpn-thats-right-you','EFF']],
 firewalls:[['SP 800-41: Guidelines on Firewalls and Firewall Policy','https://csrc.nist.gov/pubs/sp/800/41/r1/final','NIST'],W('Firewall (computing)','Firewall_(computing)')],
 segmentation:[['SP 800-207: Zero Trust Architecture','https://csrc.nist.gov/pubs/sp/800/207/final','NIST'],['BeyondCorp: A New Approach to Enterprise Security','https://research.google/pubs/beyondcorp-a-new-approach-to-enterprise-security/','Google'],W('Network segmentation','Network_segmentation')],
 ddos:[['UDP-Based Amplification Attacks (TA14-017A)','https://www.cisa.gov/news-events/alerts/2014/01/17/udp-based-amplification-attacks','CISA'],W('Denial-of-service attack','Denial-of-service_attack'),W('Mirai (malware)','Mirai_(malware)')],
 sqli:[OW('SQL Injection Prevention','SQL_Injection_Prevention'),PS('SQL injection','sql-injection'),['Exploits of a Mom (comic)','https://xkcd.com/327/','xkcd'],T10],
 xss:[OW('Cross Site Scripting Prevention','Cross_Site_Scripting_Prevention'),PS('Cross-site scripting','cross-site-scripting'),MDN('Content Security Policy','Web/HTTP/Guides/CSP')],
 'memory-safety':[['Smashing the Stack for Fun and Profit (1996)','https://phrack.org/issues/49/14','Aleph One · Phrack'],['The Heartbleed Bug','https://heartbleed.com/','Codenomicon'],['Memory safety in Chromium','https://www.chromium.org/Home/chromium-security/memory-safety/','The Chromium Projects'],W('Memory safety','Memory_safety')],
 patching:[['Known Exploited Vulnerabilities Catalog','https://www.cisa.gov/known-exploited-vulnerabilities-catalog','CISA'],['CVSS','https://www.first.org/cvss/','FIRST'],W('WannaCry ransomware attack','WannaCry_ransomware_attack'),DBIR],
 'supply-chain':[T10,W('XZ Utils backdoor','XZ_Utils_backdoor'),['Reflections on Trusting Trust (1984)','https://doi.org/10.1145/358198.358210','Ken Thompson · Communications of the ACM'],['SLSA: supply-chain levels for software','https://slsa.dev/','OpenSSF']],
 phishing:[['Recognize and Report Phishing','https://www.cisa.gov/secure-our-world/recognize-and-report-phishing','CISA'],['Phishing attacks: defending your organisation','https://www.ncsc.gov.uk/guidance/phishing','UK NCSC'],DBIR,W('Business email compromise','Business_email_compromise')],
 ransomware:[STOP,['No More Ransom: free decryption tools','https://www.nomoreransom.org/','Europol and partners'],DBIR,W('Malware','Malware')],
 'kill-chain':[ATT,['Cyber Kill Chain','https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html','Lockheed Martin'],['LOLBAS: built-in tools that attackers abuse','https://lolbas-project.github.io/','LOLBAS project']],
 detection:[['The Base-Rate Fallacy and the Difficulty of Intrusion Detection (2000)','https://doi.org/10.1145/357830.357849','Stefan Axelsson · ACM'],OW('Logging','Logging'),['Canarytokens: free traps','https://canarytokens.org/','Thinkst']],
 'incident-response':[['SP 800-61r3: Incident Response Recommendations','https://csrc.nist.gov/pubs/sp/800/61/r3/final','NIST, 2025'],['Indonesia: data protection law and practice','https://chambers.com/practice-guides/guides/data-protection-privacy-2026/indonesia','Chambers, 2026'],['BSSN: national cyber and crypto agency','https://www.bssn.go.id/','Government of Indonesia']],
 backups:[STOP,W('Backup: the 3-2-1 rule','Backup'),['SP 800-34: Contingency Planning Guide','https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final','NIST']],
 'pentest-law':[['Indonesia: cybersecurity laws and regulations','https://www.legal500.com/intelligence/indonesia/technology/indonesia-cybersecurity-laws-and-regulations','Legal 500'],['OWASP Juice Shop','https://owasp.org/www-project-juice-shop/','OWASP'],['Web Security Academy','https://portswigger.net/web-security','PortSwigger'],['TryHackMe','https://tryhackme.com/','Practice platform'],RFC(9116,'security.txt')],
 'breach-story':[CSF,STOP,DBIR,SER]
};
})();
