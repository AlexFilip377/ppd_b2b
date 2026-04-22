import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar as RNStatusBar,
  Text,
  TextInput,
  View,
  Image,
} from 'react-native';

type ScreenName = 'auth' | 'vacancies' | 'candidates' | 'candidateProfile' | 'caseDetail' | 'assistant' | 'newVacancy';
type MainTab = 'vacancies' | 'edit' | 'briefcase' | 'profile';

type Candidate = {
  id: number;
  name: string;
  city: string;
  age: number;
  sentResume?: boolean;
};

type CaseItem = {
  id: number;
  title: string;
  desc: string;
};

const candidatesSeed: Candidate[] = [
  { id: 1, name: 'Ахметова Динара', city: 'Караганда', age: 27, sentResume: true },
  { id: 2, name: 'Бектаев Тимур', city: 'Караганда', age: 33 },
  { id: 3, name: 'Бектаев Тимур', city: 'Астана', age: 33, sentResume: true },
  { id: 4, name: 'Жумабаев Арман', city: 'Алматы', age: 35, sentResume: true },
  { id: 5, name: 'Иванов Иван', city: 'Алматы', age: 25 },
  { id: 6, name: 'Иванов Сергей', city: 'Алматы', age: 28 },
  { id: 7, name: 'Ким Алина', city: 'Астана', age: 24 },
];

const casesSeed: CaseItem[] = [
  { id: 1, title: 'Оффлайн режим', desc: 'Реализовать работу приложения без интернета.' },
  { id: 2, title: 'Библиотека компонентов', desc: 'Создать набор базовых UI-компонентов.' },
  { id: 3, title: 'Развертывание сервиса', desc: 'Развернуть веб-сервис на сервере.' },
  { id: 4, title: 'Оптимизация алгоритма', desc: 'Улучшить производительность приложения.' },
  { id: 5, title: 'Каталог товаров', desc: 'Создать экран каталога с загрузкой данных с сервера.' },
];

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('auth');
  const [authMode, setAuthMode] = useState<'register' | 'login'>('login');
  const [search, setSearch] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedCase, setSelectedCase] = useState<CaseItem | null>(null);
  const [prevScreen, setPrevScreen] = useState<ScreenName>('vacancies');

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return candidatesSeed;
    return candidatesSeed.filter((c) => `${c.name} ${c.city}`.toLowerCase().includes(q));
  }, [search]);

  const activeTab: MainTab | null =
    screen === 'vacancies' || screen === 'candidates' || screen === 'candidateProfile' || screen === 'caseDetail'
      ? screen === 'candidates'
        ? 'vacancies'
        : screen === 'candidateProfile' || screen === 'caseDetail'
          ? 'profile'
          : 'vacancies'
      : screen === 'newVacancy'
        ? 'edit'
        : null;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      {screen === 'auth' && (
        <AuthScreen
          mode={authMode}
          onModeChange={setAuthMode}
          onContinue={() => setScreen('vacancies')}
        />
      )}

      {screen === 'vacancies' && (
        <VacanciesScreen
          onOpenAssistant={() => {
            setPrevScreen('vacancies');
            setScreen('assistant');
          }}
          onOpenCandidates={() => setScreen('candidates')}
          onOpenNewVacancy={() => setScreen('newVacancy')}
        />
      )}

      {screen === 'newVacancy' && (
        <NewVacancyScreen
          onBack={() => setScreen('vacancies')}
          onSubmit={() => setScreen('vacancies')}
        />
      )}

      {screen === 'candidates' && (
        <CandidatesScreen
          query={search}
          onQueryChange={setSearch}
          candidates={filteredCandidates}
          onBack={() => setScreen('vacancies')}
          onOpenAssistant={() => {
            setPrevScreen('candidates');
            setScreen('assistant');
          }}
          onOpenCandidate={(candidate) => {
            setSelectedCandidate(candidate);
            setScreen('candidateProfile');
          }}
        />
      )}

      {screen === 'candidateProfile' && selectedCandidate && (
        <CandidateProfileScreen
          candidate={selectedCandidate}
          cases={casesSeed}
          onBack={() => setScreen('candidates')}
          onOpenAssistant={() => {
            setPrevScreen('candidateProfile');
            setScreen('assistant');
          }}
          onOpenCase={(caseItem) => {
            setSelectedCase(caseItem);
            setScreen('caseDetail');
          }}
        />
      )}

      {screen === 'caseDetail' && selectedCase && (
        <CaseDetailScreen
          item={selectedCase}
          onBack={() => setScreen('candidateProfile')}
          onOpenAssistant={() => {
            setPrevScreen('caseDetail');
            setScreen('assistant');
          }}
        />
      )}

      {screen === 'assistant' && <AssistantScreen onBack={() => setScreen(prevScreen)} />}

      {activeTab && (
        <View style={styles.fixedNav}>
          <BottomNav
            active={activeTab}
            onPress={(tab) => {
              if (tab === 'vacancies') setScreen('vacancies');
              if (tab === 'edit') setScreen('newVacancy');
              if (tab === 'briefcase') setScreen('candidates');
              if (tab === 'profile') setScreen('candidateProfile');
            }}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

function AuthScreen({
  mode,
  onModeChange,
  onContinue,
}: {
  mode: 'register' | 'login';
  onModeChange: (mode: 'register' | 'login') => void;
  onContinue: () => void;
}) {
  const register = mode === 'register';
  return (
    <ScrollView contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
      <View style={styles.screen}>
        <Text style={styles.topLabel}>{register ? 'Регистрация' : 'Вход'}</Text>
        <Text style={styles.mainTitle}>{register ? 'Регистрация' : 'Вход'}</Text>

        {!register && (
          <Image source={require('./assets/images/start.png')} resizeMode="contain" style={styles.loginImg} />
        )}

        {register ? (
          <>
            <Field label="Название компании:" placeholder="название" />
            <Field label="Город:" placeholder="город, в котором живете" />
            <Field label="Email:" placeholder="login@email.com" email />
            <Field label="Пароль:" placeholder="************" secure />
            <Field label="Повторный ввод пароля:" placeholder="************" secure />
          </>
        ) : (
          <>
            <Field label="Email:" placeholder="login@email.com" email />
            <Field label="Пароль:" placeholder="************" secure />
          </>
        )}

        <Pressable style={styles.switchLink} onPress={() => onModeChange(register ? 'login' : 'register')}>
          <Text style={styles.switchText}>
            {register ? 'Уже есть аккаунт? Войти' : 'У вас нет аккаунта? Зарегистрироваться'}
          </Text>
        </Pressable>

        <Pressable style={styles.primaryBtn} onPress={onContinue}>
          <Text style={styles.primaryText}>{register ? 'Зарегистрироваться' : 'Войти'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function VacanciesScreen({
  onOpenAssistant,
  onOpenCandidates,
  onOpenNewVacancy,
}: {
  onOpenAssistant: () => void;
  onOpenCandidates: () => void;
  onOpenNewVacancy: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
      <View style={styles.headerOrange}>
        <View style={styles.row}>
          <View>
            <Text style={styles.headerTitle}>Список кандидатов</Text>
            <Text style={styles.headerSubtitle}>Действующих вакансий: 2</Text>
          </View>
          <Pressable onPress={onOpenAssistant}>
            <Text style={styles.chatIcon}>💬</Text>
          </Pressable>
        </View>
        <Pressable style={styles.smallPill} onPress={onOpenNewVacancy}>
          <Text style={styles.smallPillText}>Разместить новую вакансию</Text>
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <Feather name="search" size={16} color="#8c8c8c" />
        <Text style={styles.searchPlaceholder}>Поиск</Text>
        <Ionicons name="funnel-outline" size={16} color="#ddd" />
      </View>

      {['UX/UI дизайнер', 'Разработчик'].map((vac) => (
        <Pressable key={vac} style={styles.listItem} onPress={onOpenCandidates}>
          <View>
            <Text style={styles.listTitle}>{vac}</Text>
            <Text style={styles.listSub}>Астана, от 20 до 30</Text>
          </View>
          <View style={styles.arrowCircle}>
            <Text style={styles.arrow}>→</Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function NewVacancyScreen({ onBack, onSubmit }: { onBack: () => void; onSubmit: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
      <View style={styles.screen}>
        <Text style={styles.topLabel}>Вакансия</Text>
        <Pressable onPress={onBack}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.mainTitle}>Описание вакансии</Text>
        <Field label="Специальность:" placeholder="специальность" />
        <Field label="Город:" placeholder="город, в котором живете" />
        <View style={styles.ageRow}>
          <Text style={styles.label}>Возраст</Text>
          <Text style={styles.label}>от</Text>
          <View style={styles.ageInput} />
          <Text style={styles.label}>до</Text>
          <View style={styles.ageInput} />
        </View>

        <View style={{ flex: 1 }} />
        <Pressable style={styles.primaryBtn} onPress={onSubmit}>
          <Text style={styles.primaryText}>Разместить</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function CandidatesScreen({
  query,
  onQueryChange,
  candidates,
  onBack,
  onOpenAssistant,
  onOpenCandidate,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  candidates: Candidate[];
  onBack: () => void;
  onOpenAssistant: () => void;
  onOpenCandidate: (candidate: Candidate) => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
      <View style={styles.headerOrange}>
        <View style={styles.row}>
          <Pressable onPress={onBack}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Список кандидатов</Text>
            <Text style={styles.headerSubtitle}>Действующих вакансий: 2</Text>
          </View>
          <Pressable onPress={onOpenAssistant}>
            <Text style={styles.chatIcon}>💬</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <Feather name="search" size={16} color="#8c8c8c" />
        <TextInput
          value={query}
          onChangeText={onQueryChange}
          placeholder="Поиск"
          placeholderTextColor="#8c8c8c"
          style={styles.searchInput}
          autoCapitalize="none"
        />
        <Ionicons name="funnel-outline" size={16} color="#ddd" />
      </View>

      {candidates.map((item) => (
        <Pressable key={item.id} style={styles.listItem} onPress={() => onOpenCandidate(item)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.listTitle}>{`${item.name}, ${item.age} ${ageWord(item.age)}`}</Text>
            <Text style={styles.listSub}>{`${item.city} / 2 кейса, 3 задания`}</Text>
          </View>
          {item.sentResume && <Ionicons name="mail" size={16} color="#f1f1f1" style={{ marginRight: 10 }} />}
          <View style={styles.arrowCircle}>
            <Text style={styles.arrow}>→</Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function CandidateProfileScreen({
  candidate,
  cases,
  onBack,
  onOpenAssistant,
  onOpenCase,
}: {
  candidate: Candidate;
  cases: CaseItem[];
  onBack: () => void;
  onOpenAssistant: () => void;
  onOpenCase: (caseItem: CaseItem) => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
      <View style={styles.screen}>
        <View style={styles.row}>
          <Pressable onPress={onBack}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <View style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{`${candidate.name}`}</Text>
            <Text style={styles.mini}>{`akx@email.com`}</Text>
            <Text style={styles.mini}>Разработчик</Text>
            <Text style={styles.mini}>{`${candidate.city}, ${candidate.age} лет`}</Text>
          </View>
          <Pressable onPress={onOpenAssistant}>
            <Text style={styles.chatIcon}>💬</Text>
          </Pressable>
        </View>

        <View style={styles.separator} />
        <Pressable style={[styles.primaryBtn, { marginTop: 0, marginBottom: 14 }]} onPress={() => {}}>
          <Text style={styles.primaryText}>Рассмотреть заявку</Text>
        </Pressable>

        <Text style={styles.sectionLabel}>Список выполненных кейсов</Text>
        {cases.map((c) => (
          <Pressable key={c.id} style={styles.caseItem} onPress={() => onOpenCase(c)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.caseTitle}>{c.title}</Text>
              <Text style={styles.caseSub}>{c.desc}</Text>
            </View>
            <View style={styles.arrowCircle}>
              <Text style={styles.arrow}>→</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function CaseDetailScreen({
  item,
  onBack,
  onOpenAssistant,
}: {
  item: CaseItem;
  onBack: () => void;
  onOpenAssistant: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
      <View style={styles.screen}>
        <View style={styles.row}>
          <Pressable onPress={onBack}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <Text style={[styles.mainTitle, { flex: 1, marginBottom: 0 }]}>{item.title}</Text>
          <Pressable onPress={onOpenAssistant}>
            <Text style={styles.chatIcon}>💬</Text>
          </Pressable>
        </View>
        <Text style={styles.longText}>
          Реализовать работу приложения без интернета. Мобильные приложения не всегда работают в условиях стабильного
          интернет-соединения. Поэтому важно, чтобы приложение могло корректно работать даже при отсутствии сети.
          {'\n\n'}
          Вам необходимо добавить поддержку оффлайн-режима для экрана каталога товаров. После предыдущей успешной
          загрузки, данные из API должны сохраняться локально на устройстве пользователя.
          {'\n\n'}- все интернет-запросы должны обновляться с сервера{'\n'}- если интернет отсутствует, приложение
          должно использовать локальное хранилище{'\n'}- пользователь должен понимать текущий статус загрузки
        </Text>
      </View>
    </ScrollView>
  );
}

function AssistantScreen({ onBack }: { onBack: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.scrollPad}>
      <View style={styles.screen}>
        <View style={styles.chatHeader}>
          <Pressable onPress={onBack}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <Text style={styles.chatTitle}>ИИ-ассистент</Text>
          <View style={{ width: 20 }} />
        </View>
        <View style={styles.bubbleLeft}>
          <Text style={styles.bubbleText}>Какой вопрос Вас интересует сегодня?</Text>
        </View>
        <View style={styles.bubbleRight}>
          <Text style={styles.bubbleText}>Давай разберем вопрос по ООП</Text>
        </View>
        <View style={{ flex: 1 }} />
        <View style={styles.chatInput}>
          <Ionicons name="mic-outline" size={16} color="#fff" />
          <Text style={styles.chatInputText}>Введите сообщение...</Text>
          <Ionicons name="send-outline" size={16} color="#fff" />
        </View>
      </View>
    </ScrollView>
  );
}

function BottomNav({ active, onPress }: { active: MainTab; onPress: (tab: MainTab) => void }) {
  return (
    <View style={styles.navWrap}>
      <NavBtn active={active === 'vacancies'} onPress={() => onPress('vacancies')}>
        <Ionicons name="book-outline" size={20} color="#fff" />
      </NavBtn>
      <NavBtn active={active === 'edit'} onPress={() => onPress('edit')}>
        <Feather name="edit-3" size={18} color="#fff" />
      </NavBtn>
      <NavBtn active={active === 'briefcase'} onPress={() => onPress('briefcase')}>
        <MaterialCommunityIcons name="briefcase-outline" size={18} color="#fff" />
      </NavBtn>
      <NavBtn active={active === 'profile'} onPress={() => onPress('profile')}>
        <Ionicons name="person-outline" size={18} color="#fff" />
      </NavBtn>
    </View>
  );
}

function NavBtn({ active, onPress, children }: { active: boolean; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} style={[styles.navBtn, active && styles.navBtnActive]}>
      {children}
    </Pressable>
  );
}

function Field({
  label,
  placeholder,
  secure,
  email,
}: {
  label: string;
  placeholder: string;
  secure?: boolean;
  email?: boolean;
}) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#777"
        secureTextEntry={secure}
        keyboardType={email ? 'email-address' : 'default'}
        autoCapitalize={email || secure ? 'none' : 'sentences'}
        autoCorrect={!email && !secure}
      />
    </View>
  );
}

function ageWord(age: number) {
  if (age % 10 === 1 && age % 100 !== 11) return 'год';
  if ([2, 3, 4].includes(age % 10) && ![12, 13, 14].includes(age % 100)) return 'года';
  return 'лет';
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#1f1b1d',
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 0) + 6 : 6,
  },
  scrollPad: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 120,
  },
  screen: {
    flex: 1,
  },
  topLabel: {
    color: '#7f7f7f',
    marginBottom: 12,
  },
  mainTitle: {
    color: '#f6f6f6',
    fontSize: 38,
    lineHeight: 40,
    marginBottom: 14,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    color: '#d2d2d2',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#6b6b6b',
    borderRadius: 14,
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  switchLink: {
    marginTop: 14,
    alignItems: 'center',
  },
  switchText: {
    color: '#9a9a9a',
    fontSize: 12,
  },
  primaryBtn: {
    backgroundColor: '#c96f2b',
    borderRadius: 18,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryText: {
    color: '#fff',
    fontSize: 24,
  },
  loginImg: {
    width: '100%',
    height: 180,
    marginBottom: 10,
  },
  headerOrange: {
    backgroundColor: '#c96f2b',
    borderRadius: 28,
    padding: 14,
    marginBottom: 10,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 40,
    lineHeight: 43,
  },
  headerSubtitle: {
    color: '#f0f0f0',
    marginTop: 2,
    marginBottom: 8,
  },
  chatIcon: {
    fontSize: 18,
    color: '#fff',
  },
  smallPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#111',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  smallPillText: {
    color: '#fff',
  },
  searchWrap: {
    backgroundColor: '#111',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4f4f4f',
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  searchPlaceholder: {
    color: '#8c8c8c',
    flex: 1,
  },
  searchInput: {
    color: '#fff',
    flex: 1,
    paddingVertical: 0,
  },
  listItem: {
    backgroundColor: '#111',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  listTitle: {
    color: '#f2f2f2',
    fontSize: 16,
    marginBottom: 3,
  },
  listSub: {
    color: '#8f8f8f',
    fontSize: 12,
  },
  arrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: '#c96f2b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    color: '#111',
    fontWeight: '700',
    fontSize: 16,
  },
  back: {
    color: '#fff',
    fontSize: 26,
    marginRight: 8,
  },
  ageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  ageInput: {
    width: 54,
    height: 34,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#666',
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 999,
    backgroundColor: '#2f2f2f',
    marginRight: 10,
  },
  name: {
    color: '#fff',
    fontSize: 18,
  },
  mini: {
    color: '#a7a7a7',
    fontSize: 12,
  },
  separator: {
    height: 1,
    backgroundColor: '#585858',
    marginVertical: 10,
  },
  sectionLabel: {
    color: '#cfcfcf',
    marginBottom: 8,
  },
  caseItem: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 10,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  caseTitle: {
    color: '#f0f0f0',
    marginBottom: 3,
  },
  caseSub: {
    color: '#7f7f7f',
    fontSize: 12,
  },
  longText: {
    color: '#d2d2d2',
    lineHeight: 21,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  chatTitle: {
    color: '#fff',
    fontSize: 16,
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 10,
    maxWidth: '75%',
    marginBottom: 10,
  },
  bubbleRight: {
    alignSelf: 'flex-end',
    backgroundColor: '#c96f2b',
    borderRadius: 12,
    padding: 10,
    maxWidth: '75%',
  },
  bubbleText: {
    color: '#fff',
    fontSize: 12,
  },
  chatInput: {
    backgroundColor: '#111',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chatInputText: {
    color: '#7f7f7f',
    flex: 1,
  },
  fixedNav: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
  },
  navWrap: {
    backgroundColor: '#0f0f0f',
    borderRadius: 28,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnActive: {
    backgroundColor: '#c96f2b',
  },
});
