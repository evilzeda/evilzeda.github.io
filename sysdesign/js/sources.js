/* Further reading for every lesson. The original designed-to-scale lesson is added automatically by the engine.
   Format: [title, url, publisher] */
(function(){
const W=(t,slug)=>[t,'https://en.wikipedia.org/wiki/'+slug,'Wikipedia'];
const SRE=(t,slug)=>[t,'https://sre.google/sre-book/'+slug+'/','Google SRE book'];
const PRIMER=['The System Design Primer','https://github.com/donnemartin/system-design-primer','Donne Martin · GitHub'];
const OWASP=(t,f)=>[t,'https://cheatsheetseries.owasp.org/cheatsheets/'+f+'.html','OWASP Cheat Sheet Series'];
const MF=(t,path)=>[t,'https://martinfowler.com/'+path,'martinfowler.com'];
SD.src={
  'request-lifecycle':[
    ['What is DNS? How a lookup travels','https://www.cloudflare.com/learning/dns/what-is-dns/','Cloudflare Learning Center'],
    W('Transmission Control Protocol (handshake)','Transmission_Control_Protocol'),
    W('Transport Layer Security (TLS)','Transport_Layer_Security')],
  'latency-throughput':[
    SRE('Monitoring Distributed Systems: the four golden signals','monitoring-distributed-systems'),
    W('Queueing theory','Queueing_theory'),
    W("Little's law",'Little%27s_law')],
  'napkin-math':[
    PRIMER,
    W('Back-of-the-envelope calculation','Back-of-the-envelope_calculation')],
  'vertical-horizontal':[
    W('Scalability: horizontal and vertical scaling','Scalability'),
    PRIMER],
  'load-balancing':[
    SRE('Load Balancing in the Datacenter','load-balancing-datacenter'),
    SRE('Load Balancing at the Frontend','load-balancing-frontend'),
    W('Load balancing (computing)','Load_balancing_(computing)')],
  'stateless':[
    ['The Twelve-Factor App: VI. Processes (stateless)','https://12factor.net/processes','12factor.net'],
    W('Session (computer science)','Session_(computer_science)')],
  'caching':[
    W('Cache (computing)','Cache_(computing)'),
    W('Cache stampede','Cache_stampede'),
    PRIMER],
  'cdn':[
    ['What is a CDN?','https://www.cloudflare.com/learning/cdn/what-is-a-cdn/','Cloudflare Learning Center'],
    W('Content delivery network','Content_delivery_network')],
  'sql-nosql':[
    W('NoSQL','NoSQL'),
    W('Relational database','Relational_database'),
    PRIMER],
  'indexes':[
    ['Anatomy of an SQL Index: the B-tree','https://use-the-index-luke.com/sql/anatomy','Use The Index, Luke · Markus Winand'],
    W('B-tree','B-tree')],
  'storage-engines':[
    W('Log-structured merge-tree','Log-structured_merge-tree'),
    W('Write-ahead logging','Write-ahead_logging'),
    W('B-tree','B-tree')],
  'replication':[
    W('Replication (computing)','Replication_(computing)'),
    W('Eventual consistency','Eventual_consistency')],
  'sharding':[
    W('Shard (database architecture)','Shard_(database_architecture)'),
    PRIMER],
  'consistent-hashing':[
    W('Consistent hashing','Consistent_hashing')],
  'unique-ids':[
    ['Announcing Snowflake','https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake','X (Twitter) Engineering'],
    W('Snowflake ID','Snowflake_ID'),
    W('Universally unique identifier (UUID)','Universally_unique_identifier')],
  'cap':[
    W('CAP theorem','CAP_theorem'),
    W('Eventual consistency','Eventual_consistency'),
    W('Quorum (distributed computing)','Quorum_(distributed_computing)')],
  'consensus':[
    ['The Raft Consensus Algorithm (paper, visualisation)','https://raft.github.io/','raft.github.io'],
    SRE('Managing Critical State: Distributed Consensus','managing-critical-state')],
  'transactions':[
    ['Transaction Isolation','https://www.postgresql.org/docs/current/transaction-iso.html','PostgreSQL documentation'],
    W('ACID','ACID')],
  'files':[
    W('Object storage','Object_storage'),
    W('Content delivery network','Content_delivery_network')],
  'apis':[
    W('REST','REST'),
    ['Learn GraphQL','https://graphql.org/learn/','graphql.org'],
    ['Introduction to gRPC','https://grpc.io/docs/what-is-grpc/introduction/','grpc.io']],
  'queues':[
    W('Message queue','Message_queue'),
    PRIMER],
  'pubsub':[
    ['Apache Kafka: introduction (topics, partitions, consumer groups)','https://kafka.apache.org/documentation/#introduction','Apache Kafka docs'],
    W('Publish–subscribe pattern','Publish%E2%80%93subscribe_pattern')],
  'realtime':[
    ['The WebSocket API','https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API','MDN Web Docs'],
    ['Using server-sent events','https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events','MDN Web Docs']],
  'redundancy':[
    W('High availability','High_availability'),
    SRE('Addressing Cascading Failures','addressing-cascading-failures')],
  'rate-limiting':[
    SRE('Handling Overload','handling-overload'),
    W('Token bucket','Token_bucket')],
  'timeouts-retries':[
    ['Timeouts, retries, and backoff with jitter','https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/','Amazon Builders’ Library'],
    SRE('Addressing Cascading Failures','addressing-cascading-failures'),
    W('Circuit breaker design pattern','Circuit_breaker_design_pattern')],
  'observability':[
    SRE('Monitoring Distributed Systems','monitoring-distributed-systems'),
    SRE('Service Level Objectives','service-level-objectives')],
  'microservices':[
    MF('Microservices (Lewis & Fowler)','articles/microservices.html'),
    MF('Microservice Trade-Offs','articles/microservice-trade-offs.html')],
  'service-discovery':[
    W('Service discovery','Service_discovery'),
    MF('Microservices (Lewis & Fowler)','articles/microservices.html')],
  'sagas':[
    ['Pattern: Saga','https://microservices.io/patterns/data/saga.html','microservices.io · Chris Richardson'],
    ['Saga distributed transactions pattern','https://learn.microsoft.com/en-us/azure/architecture/patterns/saga','Microsoft Azure Architecture Center']],
  'batch-stream':[
    W('Stream processing','Stream_processing'),
    W('Batch processing','Batch_processing'),
    ['Apache Kafka: introduction','https://kafka.apache.org/documentation/#introduction','Apache Kafka docs']],
  'authentication':[
    OWASP('Password Storage Cheat Sheet','Password_Storage_Cheat_Sheet'),
    OWASP('Authentication Cheat Sheet','Authentication_Cheat_Sheet'),
    W('OpenID Connect','OpenID_Connect')],
  'authorization':[
    OWASP('Insecure Direct Object Reference Prevention','Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet'),
    OWASP('Authorization Cheat Sheet','Authorization_Cheat_Sheet'),
    W('Role-based access control','Role-based_access_control')],
  'encryption':[
    W('Transport Layer Security','Transport_Layer_Security'),
    OWASP('Secrets Management Cheat Sheet','Secrets_Management_Cheat_Sheet'),
    OWASP('Cryptographic Storage Cheat Sheet','Cryptographic_Storage_Cheat_Sheet')],
  'testing':[
    MF('The Practical Test Pyramid','articles/practical-test-pyramid.html'),
    MF('Test Pyramid (bliki)','bliki/TestPyramid.html')],
  'cicd':[
    MF('Continuous Integration','articles/continuousIntegration.html'),
    MF('Canary Release','bliki/CanaryRelease.html'),
    MF('Feature Toggles','articles/feature-toggles.html')],
  'hld-lld':[
    PRIMER,
    W('Systems design','Systems_design')],
  'design-url-shortener':[
    W('URL shortening','URL_shortening'),
    PRIMER],
  'design-news-feed':[
    PRIMER,
    W('News feed','News_feed')],
  'design-content-check':[
    ['How Content ID works','https://support.google.com/youtube/answer/2797370','YouTube Help'],
    ['Learn about Content ID claims (block, monetise, track)','https://support.google.com/youtube/answer/6013276','YouTube Help'],
    ['An Industrial-Strength Audio Search Algorithm (Shazam paper)','https://www.princeton.edu/~cuff/ele201/files/Wang03-shazam.pdf','Avery Wang · ISMIR 2003'],
    W('Acoustic fingerprint','Acoustic_fingerprint'),
    ['PDQ & TMK+PDQF: open-source image and video hashing','https://github.com/facebook/ThreatExchange','Meta · GitHub']],
  'design-chat':[
    ['The WebSocket API','https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API','MDN Web Docs'],
    W('Instant messaging','Instant_messaging'),
    PRIMER],
  'docker-internals':[
    ['Docker overview: architecture, daemon, client, registries','https://docs.docker.com/get-started/docker-overview/','Docker Docs'],
    ['Storage drivers: images, layers and copy-on-write','https://docs.docker.com/engine/storage/drivers/','Docker Docs'],
    W('Linux namespaces','Linux_namespaces'),
    W('cgroups','Cgroups')],
  'uber-matching':[
    ['H3: Uber’s hexagonal hierarchical spatial index','https://www.uber.com/blog/h3/','Uber Engineering'],
    ['Uber’s real-time market platform (supply, demand, DISCO)','https://www.infoq.com/news/2015/03/uber-realtime-market-platform','InfoQ'],
    ['How Uber scales their real-time market platform','https://highscalability.com/how-uber-scales-their-real-time-market-platform/','High Scalability'],
    W('Assignment problem','Assignment_problem')],
  'youtube-live':[
    ['YouTube Live ingestion protocol comparison (RTMP vs HLS/DASH)','https://developers.google.com/youtube/v3/live/guides/ingestion-protocol-comparison','Google for Developers'],
    ['Delivering live YouTube content via HLS','https://developers.google.com/youtube/data/live/guides/hls-ingestion','Google for Developers'],
    ['Live stream latency settings','https://support.google.com/youtube/answer/10349430','YouTube Help'],
    W('Adaptive bitrate streaming','Adaptive_bitrate_streaming')],
  'netflix-streaming':[
    ['Open Connect overview (PDF)','https://openconnect.netflix.com/Open-Connect-Overview.pdf','Netflix Open Connect'],
    ['How Netflix works with ISPs around the globe','https://about.netflix.com/en/news/how-netflix-works-with-isps-around-the-globe-to-deliver-a-great-viewing-experience','Netflix'],
    ['Netflix content distribution through Open Connect','https://blog.apnic.net/2018/06/20/netflix-content-distribution-through-open-connect/','APNIC Blog']],
  'collab-docs':[
    ['What’s different about the new Google Docs: conflict resolution','https://drive.googleblog.com/2010/09/whats-different-about-new-google-docs_22.html','Google Drive Blog'],
    ['What’s different about the new Google Docs: making collaboration fast','https://drive.googleblog.com/2010/09/whats-different-about-new-google-docs.html','Google Drive Blog'],
    ['Real differences between OT and CRDT for co-editors','https://arxiv.org/pdf/1810.02137.pdf','arXiv'],
    W('Operational transformation','Operational_transformation')],
  'payments':[
    ['Idempotent requests','https://docs.stripe.com/api/idempotent_requests','Stripe API reference'],
    ['Designing robust and predictable APIs with idempotency','https://stripe.com/blog/idempotency','Stripe Blog'],
    W('Double-entry bookkeeping','Double-entry_bookkeeping')],
  'doc-converter':[
    ['DOCX (Office Open XML) format description','https://loc.gov/preservation/digital/formats/fdd/fdd000397.shtml','Library of Congress'],
    W('Office Open XML file formats','Office_Open_XML_file_formats'),
    ['Why reading PDFs is hard (content streams, reading order)','https://www.llamaindex.ai/blog/why-reading-pdfs-is-hard','LlamaIndex Blog'],
    ['pdf2docx: rule-based PDF → DOCX (PyMuPDF + python-docx)','https://github.com/artifexsoftware/pdf2docx','Artifex · GitHub'],
    ['LibreOffice command line (--convert-to, implies --headless)','https://manpages.debian.org/trixie/libreoffice-common/libreoffice.1.en.html','Debian manpages'],
    W('Optical character recognition','Optical_character_recognition')],
  'web-search':[
    ['In-depth guide to how Google Search works','https://developers.google.com/search/docs/fundamentals/how-search-works','Google Search Central'],
    W('Inverted index','Inverted_index'),
    W('Web crawler','Web_crawler'),
    W('PageRank','PageRank')],
  'file-sync':[
    ['Streaming file synchronization','https://dropbox.tech/infrastructure/streaming-file-synchronization','Dropbox Tech Blog'],
    ['Inside LAN Sync (blocks and namespaces)','https://dropbox.tech/infrastructure/inside-lan-sync','Dropbox Tech Blog'],
    ['Inside the Magic Pocket (block storage)','https://dropbox.tech/infrastructure/inside-the-magic-pocket','Dropbox Tech Blog']],
  'kubernetes':[
    ['Kubernetes components','https://kubernetes.io/docs/concepts/overview/components/','Kubernetes Docs'],
    ['Cluster architecture','https://kubernetes.io/docs/concepts/architecture/','Kubernetes Docs'],
    ['Controllers','https://kubernetes.io/docs/concepts/architecture/controller/','Kubernetes Docs']],
  'flash-sale':[
    ['Build a virtual waiting room with DynamoDB and Lambda at SeatGeek','https://aws.amazon.com/blogs/architecture/build-a-virtual-waiting-room-with-amazon-dynamodb-and-aws-lambda-at-seatgeek/','AWS Architecture Blog'],
    ['Ticketing system and the virtual waiting room (talk)','https://www.infoq.com/presentations/ticketing-system-virtual-waiting-room/','InfoQ · SeatGeek'],
    ['Redis SET (NX, EX options)','https://redis.io/docs/latest/commands/set/','Redis Docs']],
  'llm-serving':[
    ['Efficient Memory Management for LLM Serving with PagedAttention','https://arxiv.org/abs/2309.06180','Kwon et al. · SOSP 2023'],
    ['vLLM project','https://sky.cs.berkeley.edu/project/vllm/','UC Berkeley Sky Lab'],
    ['Server-sent events','https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events','MDN Web Docs']]
};
})();

/* Steps where the arrows happen at the same time (fan-out, broadcast, spread) rather than in order. 1-based. */
(function(){
const PAR={
  'latency-throughput':[6,7],
  'vertical-horizontal':[6,7,8],
  'load-balancing':[5,9],
  'stateless':[6,8],
  'cdn':[4,7,8],
  'replication':[3,6,8],
  'sharding':[2,5,6,7],
  'consistent-hashing':[3,4,7],
  'cap':[1,7],
  'consensus':[7],
  'pubsub':[2,3,4,7],
  'queues':[5],
  'redundancy':[4,6,8],
  'observability':[2,6],
  'microservices':[3,4,6,7],
  'service-discovery':[4,5,6],
  'batch-stream':[6],
  'authorization':[6],
  'encryption':[7],
  'netflix-streaming':[5],
  'web-search':[2,5],
  'kubernetes':[5],
  'llm-serving':[6],
  'testing':[8]
};
for(const id in PAR){const L=SD.LESSONS[id];if(!L)continue;PAR[id].forEach(n=>{if(L.steps[n-1])L.steps[n-1].par=1})}
})();
