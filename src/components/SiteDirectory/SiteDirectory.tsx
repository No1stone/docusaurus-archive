import React, {useState} from 'react';
import styles from './styles.module.css';

type Site = {name: string; url: string};
type Section = {id: string; title: string; sites: Site[]};

const sections: Section[] = [
  {id: 'security-news', title: '보안뉴스와 취약점', sites: [
    {name: 'KISA 보안공지', url: 'https://www.boho.or.kr/kr/bbs/list.do?bbsId=B0000133&menuNo=205020'},
    {name: 'The Hacker News', url: 'https://thehackernews.com/'},
    {name: 'BleepingComputer', url: 'https://www.bleepingcomputer.com/'},
    {name: 'SOC Prime', url: 'https://socprime.com/ko/blog/'},
    {name: 'CISA KEV', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'},
    {name: '보안뉴스', url: 'https://www.boannews.com/'},
  ]},
  {id: 'it-news', title: 'IT 뉴스와 실무 이야기', sites: [
    {name: '요즘IT', url: 'https://yozm.wishket.com/magazine/list/new/'},
  ]},
  {id: 'cloud', title: '클라우드 콘솔', sites: [
    {name: 'AWS Console', url: 'https://console.aws.amazon.com/'},
    {name: 'Google Cloud Console', url: 'https://console.cloud.google.com/'},
    {name: 'Azure Portal', url: 'https://portal.azure.com/'},
  ]},
  {id: 'ecosystems', title: '프로젝트와 생태계', sites: [
    {name: 'Spring.io', url: 'https://spring.io/projects'},
    {name: 'Apache', url: 'https://projects.apache.org/'},
    {name: 'CNCF', url: 'https://www.cncf.io/projects/'},
    {name: 'CNCF Landscape', url: 'https://landscape.cncf.io/'},
    {name: 'Linux Foundation', url: 'https://www.linuxfoundation.org/projects'},
  ]},
  {id: 'repositories', title: '코드와 이미지 저장소', sites: [
    {name: 'GitHub', url: 'https://github.com/'},
    {name: 'GitLab', url: 'https://gitlab.com/'},
    {name: 'Docker Hub', url: 'https://hub.docker.com/'},
    {name: 'Quay.io', url: 'https://quay.io/'},
  ]},
  {id: 'packages', title: '패키지와 의존성', sites: [
    {name: 'Maven Central', url: 'https://central.sonatype.com/'},
    {name: 'npm', url: 'https://www.npmjs.com/'},
    {name: 'PyPI', url: 'https://pypi.org/'},
    {name: 'Gradle Plugin Portal', url: 'https://plugins.gradle.org/'},
    {name: 'Artifact Hub', url: 'https://artifacthub.io/'},
  ]},
  {id: 'docs', title: '공식 문서', sites: [
    {name: 'Git', url: 'https://git-scm.com/doc'},
    {name: 'Docker', url: 'https://docs.docker.com/'},
    {name: 'Kubernetes', url: 'https://kubernetes.io/ko/docs/home/'},
    {name: 'Spring', url: 'https://spring.io/projects/spring-boot#learn'},
    {name: 'NGINX', url: 'https://nginx.org/en/docs/'},
    {name: 'Gradle', url: 'https://docs.gradle.org/'},
    {name: 'React', url: 'https://react.dev/'},
    {name: 'MDN Web Docs', url: 'https://developer.mozilla.org/ko/'},
  ]},
  {id: 'learning', title: '교육과 실습', sites: [
    {name: 'Udemy', url: 'https://www.udemy.com/'},
    {name: '인프런', url: 'https://www.inflearn.com/'},
    {name: 'KodeKloud', url: 'https://kodekloud.com/'},
    {name: 'Linux Foundation 교육', url: 'https://training.linuxfoundation.org/'},
  ]},
  {id: 'threat-intelligence', title: '위협 조회와 차단 피드', sites: [
    {name: 'CloudyMous', url: 'https://def.cloudymous.com/feed'},
    {name: 'AbuseIPDB', url: 'https://www.abuseipdb.com/'},
    {name: 'GreyNoise', url: 'https://viz.greynoise.io/'},
    {name: 'VirusTotal', url: 'https://www.virustotal.com/'},
    {name: 'Spamhaus DROP', url: 'https://www.spamhaus.org/blocklists/do-not-route-or-peer/'},
  ]},
  {id: 'diagnostics', title: '네트워크와 서버 진단', sites: [
    {name: 'Shodan', url: 'https://www.shodan.io/'},
    {name: 'SSL Labs', url: 'https://www.ssllabs.com/ssltest/'},
    {name: 'Security Headers', url: 'https://securityheaders.com/'},
    {name: 'Internet.nl', url: 'https://internet.nl/'},
    {name: 'Google Admin Toolbox', url: 'https://toolbox.googleapps.com/apps/dig/'},
  ]},
  {id: 'research', title: '연구와 기술 동향', sites: [
    {name: 'arXiv', url: 'https://arxiv.org/'},
    {name: 'USENIX', url: 'https://www.usenix.org/publications'},
    {name: 'ACM Digital Library', url: 'https://dl.acm.org/'},
    {name: 'IEEE Xplore', url: 'https://ieeexplore.ieee.org/'},
    {name: 'CNCF Blog', url: 'https://www.cncf.io/blog/'},
    {name: 'AWS Architecture Blog', url: 'https://aws.amazon.com/blogs/architecture/'},
  ]},
];

function SiteCard({site}: {site: Site}) {
  const [failed, setFailed] = useState(false);
  const host = new URL(site.url).hostname;
  return (
    <a className={styles.card} href={site.url} target="_blank" rel="noopener noreferrer">
      <span className={styles.icon} aria-hidden="true">
        {failed ? <span className={styles.initial}>{site.name.slice(0, 2)}</span> :
          <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
            width="32" height="32" alt="" loading="lazy" referrerPolicy="no-referrer"
            onError={() => setFailed(true)} />}
      </span>
      <span className={styles.name}>{site.name}</span>
      <span className={styles.arrow} aria-hidden="true">↗</span>
      <span className={styles.srOnly}> (새 탭에서 열기)</span>
    </a>
  );
}

export default function SiteDirectory() {
  return <div className={styles.directory}>
    <nav className={styles.navigation} aria-label="사이트 분류">
      {sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}
    </nav>
    {sections.map(section => <section key={section.id} className={styles.section} aria-labelledby={section.id}>
      <h2 id={section.id} className={styles.heading}>
        {section.title}<span className={styles.count}>{section.sites.length}</span>
      </h2>
      <div className={styles.grid}>{section.sites.map(site => <SiteCard key={site.url} site={site}/>)}</div>
    </section>)}
  </div>;
}
