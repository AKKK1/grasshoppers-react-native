// English is the source language. Unknown strings stay in English until translated.
import {russian} from './translationsRu';

const georgian:Record<string,string>={
  'Play':'თამაში','Collection':'კოლექცია','Shop':'მაღაზია','Social':'სოციალური',
  'More':'მეტი','Settings':'პარამეტრები','Profile':'პროფილი','Back':'უკან',
  'PLAY':'თამაში','SHOP':'მაღაზია','HOME':'მთავარი','BACK':'უკან',
  'CLAIM':'აღება','SAVE':'შენახვა','CANCEL':'გაუქმება','CONTINUE':'გაგრძელება',
  'LEAVE':'გასვლა','SHARE':'გაზიარება','REMOVE':'წაშლა','ACCEPT':'მიღება',
  'NEXT':'შემდეგი','FREE':'უფასო','PREMIUM':'პრემიუმი','GOLD':'ოქრო',
  'Gems':'ბრილიანტები','Gold':'ოქრო','Heroes':'გმირები','Boards':'დაფები',
  'Bombs':'ბომბები','Flags':'დროშები','Characters':'პერსონაჟები',
  'Featured':'რჩეული','Passes':'პასები','Daily':'დღიური','Events':'ივენთები',
  'Missions':'მისიები','Season Pass':'სეზონის პასი','Battle Pass':'საბრძოლო პასი',
  'Island Journey':'კუნძულების მოგზაურობა','Classic':'კლასიკური','Ranked':'რეიტინგული',
  'Leaderboard':'ლიდერბორდი','Match History':'მატჩების ისტორია',
  'Trophy Museum':'თასების მუზეუმი','Privacy':'კონფიდენციალურობა',
  'Game Rules':'თამაშის წესები','Private Room':'პირადი ოთახი',
  'Room Match':'ოთახის მატჩი','Level':'დონე','LEVEL':'დონე',
  'Player name':'მოთამაშის სახელი','Player code':'მოთამაშის კოდი',
  'Friend requests':'მეგობრობის მოთხოვნები','Your friends':'შენი მეგობრები',
  'Sound & feedback':'ხმა და გამოხმაურება','Account':'ანგარიში',
  'Board characters':'პერსონაჟები დაფაზე','Music':'მუსიკა',
  'Sound effects':'ხმოვანი ეფექტები','Haptics':'ვიბრაცია',
  'Music volume':'მუსიკის ხმა','Effects volume':'ეფექტების ხმა',
  'VFX intensity':'ვიზუალური ეფექტები','Match music theme':'მატჩის მუსიკის თემა',
  'Show my character':'აჩვენე ჩემი პერსონაჟი',
  'Show rival character':'აჩვენე მოწინააღმდეგის პერსონაჟი',
  'Progress is saved on this device.':'პროგრესი ამ მოწყობილობაზე ინახება.',
  'Promo code':'პრომო კოდი','PROMO CODE':'პრომო კოდი','ENTER CODE':'შეიყვანე კოდი',
  'Have a code? Enter it here to claim your reward.':'გაქვს კოდი? შეიყვანე და მიიღე ჯილდო.',
  'Heroes to collect':'შესაგროვებელი გმირები','Island boards':'კუნძულის დაფები',
  'SEE ALL CHARACTERS':'ყველა პერსონაჟი','SEE ALL BOARDS':'ყველა დაფა',
  'BUY · 1,000':'ყიდვა · 1,000','OWNED':'შეძენილია','EQUIPPED':'არჩეულია',
  'LOCKED':'დაბლოკილია','VIEW OFFER':'შეთავაზების ნახვა',
  'VIEW OFFERS':'შეთავაზებების ნახვა','VIEW SPECIAL OFFER':'სპეცშეთავაზება',
  'VIP Island Bundle':'VIP კუნძულის ნაკრები','Free rewards':'უფასო ჯილდოები',
  'Premium rewards':'პრემიუმ ჯილდოები','Two reward tracks · one season':'ორი ჯილდოს ხაზი · ერთი სეზონი',
  'SANTA GIFT · Included with Premium Battle Pass':'სანტა საჩუქრად · პრემიუმ პასთან ერთად',
  'Claim your free reward':'მიიღე უფასო ჯილდო','✦ Daily bonus':'✦ დღიური ბონუსი',
  'OPEN PROFILE':'პროფილის გახსნა','CHANGE IN SETTINGS':'შეცვლა პარამეტრებში',
  'SHARE INVITE LINK':'მოსაწვევის გაზიარება','COPY ID':'კოდის კოპირება',
  'COPY PLAYER CODE':'მოთამაშის კოდის კოპირება','CREATE ROOM':'ოთახის შექმნა',
  'JOIN ROOM':'ოთახში შესვლა','JOIN BY CODE':'კოდით შესვლა',
  'Room ID':'ოთახის კოდი','ROOM ID':'ოთახის კოდი',
  'Daily bonus':'დღიური ბონუსი','PLAY AGAIN':'თავიდან თამაში',
  'WATCH AD':'რეკლამის ნახვა','WATCH AD TO CONTINUE':'რეკლამით გაგრძელება',
  'DOUBLE COINS · WATCH AD':'ორმაგი ოქრო · რეკლამა',
  'DOUBLE XP · WATCH AD':'ორმაგი გამოცდილება · რეკლამა',
  'BACK TO MATCH':'მატჩში დაბრუნება','BACK TO HOME':'მთავარზე დაბრუნება',
  'VIEW PRIVACY NOTICE':'კონფიდენციალურობის ნახვა',
  'SIGN IN WITH GOOGLE':'Google-ით შესვლა','LOG OUT':'გამოსვლა',
  'SAVE CODE AS CONTACT':'კოდის კონტაქტად შენახვა',
  'No friends yet.':'მეგობრები ჯერ არ გყავს.',
  'No incoming requests.':'შემოსული მოთხოვნები არ არის.',
  'No online account is signed in.':'ონლაინ ანგარიშში შესული არ ხარ.',
  'No ranked matches yet.':'რეიტინგული მატჩები ჯერ არ არის.',
  'No team matches yet.':'გუნდური მატჩები ჯერ არ არის.',
  'Your next adventure':'შენი შემდეგი თავგადასავალი',
  'Your team':'შენი გუნდი','Your tournament':'შენი ტურნირი',
  'Your best winning time for each difficulty is saved on this device.':
    'თითოეული სირთულის საუკეთესო დრო ამ მოწყობილობაზე ინახება.',
  'FASTEST CLASSIC WINS':'კლასიკის საუკეთესო დროები',
  'CLASSIC RECORDS':'კლასიკის რეკორდები','CURRENT RANK':'მიმდინარე რეიტინგი',
  'LIVE LEADERBOARDS':'ცოცხალი ლიდერბორდი','PLAY CLASSIC NOW':'კლასიკის დაწყება',
  'PLAY THIS ISLAND ›':'ამ კუნძულზე თამაში ›',
  'FREE & PREMIUM TRACKS':'უფასო და პრემიუმ ჯილდოები',
  'SEASON PASS':'სეზონის პასი','REWARD':'ჯილდო',
  'Language / ენა':'ენა','Choose the language used in menus and game screens.':
    'აირჩიე მენიუსა და თამაშის ეკრანების ენა.',
  'Background soundtrack':'ფონური მუსიკა','Moves and rewards':'სვლები და ჯილდოები',
  'Touch feedback':'შეხების გამოხმაურება',
  'Keep the tile outline when hidden':'დამალვისას უჯრის კონტური დარჩება',
  'Hide the opponent on the board':'დამალე მოწინააღმდეგე დაფაზე',
  'Choose a name':'აირჩიე სახელი',
  'Privacy notice · 12 December 2026':'კონფიდენციალურობის შეტყობინება · 2026 წლის 12 დეკემბერი',
  '+ Boards':'+ დაფები',
  'Sign-in needs the Google OAuth client and account service.':
    'შესასვლელად საჭიროა Google OAuth და ანგარიშის სერვისი.',
  'Read how local progress and online leaderboard data are handled.':
    'ნახე, როგორ ინახება პროგრესი და ლიდერბორდის მონაცემები.',
  'Local profile ·':'ლოკალური პროფილი ·',
  'Google sign-in unavailable':'Google-ით შესვლა მიუწვდომელია',
  'Log out unavailable':'გასვლა მიუწვდომელია',
  'Your player code':'შენი მოთამაშის კოდი','Change avatar':'ავატარის შეცვლა',
  'NAME CHANGE CARD · 100 DIAMONDS':'სახელის შეცვლის ბარათი · 100 ბრილიანტი',
  'Name Change Cards':'სახელის შეცვლის ბარათები',
  'Your recent rewards':'ბოლო ჯილდოები','Monthly victories, daily visits and your best adventures.':
    'თვიური მოგებები, ყოველდღიური შესვლა და საუკეთესო თავგადასავლები.',
  'VIEW ALL TROPHIES':'ყველა თასი','TROPHIES':'თასები',
  'achievements':'მიღწევები','completed':'დასრულებულია',
  'rewards unlocked':'ჯილდო გახსნილია','free changes left':'უფასო ცვლილება დარჩა',
  'Journey stages':'მოგზაურობის ეტაპები','Season rewards':'სეზონის ჯილდოები',
  'Seven day cycle':'შვიდდღიანი ციკლი','DAY':'დღე','Day':'დღე',
  'TODAY':'დღეს','YESTERDAY':'გუშინ',
  'Your mystery reward may contain gold or diamonds.':
    'საიდუმლო ჯილდოში შეიძლება ოქრო ან ბრილიანტები იყოს.',
  'One surprise each day':'ყოველდღე ერთი სიურპრიზი',
  'Seven missions today · one 10-diamond challenge.':
    'დღეს შვიდი მისიაა · ერთში 10 ბრილიანტია.',
  'Fastest Classic wins':'კლასიკის ყველაზე სწრაფი მოგებები',
  '✦ Game records':'✦ თამაშის რეკორდები',
  'ONE MORE CHANCE?':'კიდევ ერთი შანსი?',
  'Continue this Classic game with one life.':'გააგრძელე კლასიკა ერთი სიცოცხლით.',
  'YOU LOSE THE GAME':'თამაში წააგე','ACCEPT DEFEAT':'მარცხის მიღება',
  'ABANDON MATCH?':'გავიდეთ მატჩიდან?',
  'Leaving now counts as a loss.':'ახლა გასვლა წაგებად ჩაითვლება.',
  'Leaving the match counts as a loss.':'მატჩიდან გასვლა წაგებად ჩაითვლება.',
  'SURRENDER':'დანებება','KEEP PLAYING':'თამაშის გაგრძელება',
  'STUNNED':'გაბრუებული','THREE ATTEMPTS USED':'სამივე ცდა გამოიყენე',
  'Back in':'დაბრუნება',
  'Watch a rewarded ad to continue with one attempt.':
    'ნახე რეკლამა და მიიღე გაგრძელების ერთი ცდა.',
  'Your rival keeps clearing tiles while you recover.':
    'სანამ ძალას იკრებ, მოწინააღმდეგე უჯრებს ხსნის.',
  'CONNECTION LOST · BOT MATCH CONTINUES · RP SYNC PENDING':
    'კავშირი გაწყდა · ბოტთან მატჩი გრძელდება · ქულები სინქრონიზდება',
  'CLEAR 75% OF YOUR ZONE':'გახსენი შენი ზონის 75%',
  'PLACE FLAG ON BOMB':'მონიშნე ბომბი დროშით',
  'One board · three zones':'ერთი დაფა · სამი ზონა',
  'SAFE LEFT':'უსაფრთხო უჯრები','FLAG':'დროშა',
  'Pinch with two fingers or scroll to zoom · drag to move':
    'გასადიდებლად ორი თითი ან სქროლი · გადასაადგილებლად გადაათრიე',
  'Room play needs a match server to pair players and keep boards in sync.':
    'ოთახში სათამაშოდ საჭიროა სერვერი, რომელიც მოთამაშეებს დააწყვილებს.',
  'Start the game server to create a room.':'ოთახის შესაქმნელად გაუშვი თამაშის სერვერი.',
  'Invite friends to a private match or join with a room code.':
    'მოიწვიე მეგობრები პირად მატჩში ან შედი ოთახის კოდით.',
  '2 players play 1v1. With 4 players, the room becomes 2v2.':
    'ორი მოთამაშე თამაშობს 1v1-ს; ოთხი მოთამაშე — 2v2-ს.',
  'Join by room ID':'შესვლა ოთახის კოდით','6-digit ID':'ექვსნიშნა კოდი',
  'Waiting for the host to start':'ველოდებით მასპინძელს',
  'Connecting players…':'მოთამაშეები ერთდებიან…',
  'Online match keeps running.':'ონლაინ მატჩი გრძელდება.',
  'Your team loses if you disconnect.':'კავშირის გაწყვეტისას შენი გუნდი წააგებს.',
  'LEAVE ROOM':'ოთახიდან გასვლა',
  'PLAY TOGETHER':'ერთად თამაში','Play together':'ერთად თამაში',
  'Play with your crew':'ითამაშე მეგობრებთან',
  'Room matchmaking':'ოთახის მოთამაშეების მოძებნა',
  'SAVED CONTACTS':'შენახული კონტაქტები','Prepared locally':'ლოკალურად მზადაა',
  'Send a friend request':'მეგობრობის მოთხოვნის გაგზავნა',
  'Friend player code':'მეგობრის კოდი',
  'Enter their player code. Incoming and sent requests update automatically when the server is connected.':
    'შეიყვანე მეგობრის კოდი. სერვერთან კავშირისას მოთხოვნები ავტომატურად განახლდება.',
  'Grand prize · Ember board':'მთავარი პრიზი · ემბერის დაფა',
  'Beat 10 bot rivals. One entry costs 2,000 gold.':
    'დაამარცხე 10 ბოტი. რეგისტრაცია 2,000 ოქრო ღირს.',
  'Already owned? Claim 4,000 gold instead.':
    'დაფა უკვე გაქვს? მის ნაცვლად მიიღე 4,000 ოქრო.',
  'Plus a trophy on your profile.':'და თასი შენს პროფილზე.',
  'EMBER CUP':'ემბერის თასი',
  'Choose a mode':'აირჩიე რეჟიმი','YOUR LOADOUT':'შენი აღჭურვილობა',
  'ONE-TIME BUNDLE':'ერთჯერადი ნაკრები',
  'A special start for your journey':'სპეციალური დასაწყისი მოგზაურობისთვის',
  'THREE PREMIUM REWARDS':'სამი პრემიუმ ჯილდო',
  'ISLAND BUNDLE':'კუნძულის ნაკრები',
  'One-time purchase · No timer':'ერთჯერადი შეძენა · დროის შეზღუდვის გარეშე',
  '500 Diamonds':'500 ბრილიანტი','2,500 Gold':'2,500 ოქრო',
  'Store pack ·':'მაღაზიის ნაკრები ·',
  'Gold · Gems · Daily prizes':'ოქრო · ბრილიანტები · დღიური პრიზები',
  'Classic · Ranked · 2v2':'კლასიკური · რეიტინგული · 2v2',
  '1,000 gold or stage 30':'1,000 ოქრო ან 30-ე ეტაპი',
  'View offers':'შეთავაზებების ნახვა','YOUR BOARD CLEAR':'შენ გახსენი',
  'YOUR BOARD':'შენი დაფა','VS':'VS','vs':'წინააღმდეგ',
  'RANKED':'რეიტინგული','Ranked 1v1':'რეიტინგული 1v1',
  '2v2 rooms':'2v2 ოთახები','Classic · 0%':'კლასიკური · 0%',
  'Meadow Sanctuary':'მინდვრის თავშესაფარი',
  'Ember Crucible':'ემბერის კუნძული',
  'Caucasus Mountain':'კავკასიონის მთები',
  'Frostfall Peaks':'ყინულის მწვერვალები',
  'Amethyst Hollow':'ამეთვისტოს ხეობა',
  'Coral Lagoon':'მარჯნის ლაგუნა',
  'Sunspire Oasis':'მზის ოაზისი',
  'Sakura Grove':'საკურას კორომი',
  'Storm Peak':'ქარიშხლის მწვერვალი',
  'Amberwood Grove':'ქარვის ტყე',
  'Celestial Observatory':'ციური ობსერვატორია',
  'Mycelium Lanterns':'სოკოების ფარნები',
  'Clockwork Citadel':'საათის ციხესიმაგრე',
  'Cloud Monastery':'ღრუბლების მონასტერი',
  'Share profile':'პროფილის გაზიარება','MATCH SETTINGS':'მატჩის პარამეტრები',
  'SKIP FOR NOW':'ახლა გამოტოვება','Try a 3 × 3 board':'სცადე 3 × 3 დაფა',
  'THEME':'თემა','100 GOLD':'100 ოქრო','attempts left':'ცდა დარჩა',
  '· CLEAR':'· გახსნილია','· ONLINE FRIEND':'· ონლაინ მეგობარი',
  '· Rivals':'· მეტოქეები','· SHARED':'· საერთო','· Saved locally':'· ლოკალურად შენახული',
  '· refreshes every 15 seconds':'· ახლდება ყოველ 15 წამში',
  'NEXT TIERS: 60% ×3 · 90% ×9':'შემდეგი დონეები: 60% ×3 · 90% ×9',
  'VICTORY!':'გამარჯვება!','GAME OVER':'თამაში დასრულდა',
  'TEAM VICTORY':'გუნდის გამარჯვება','TEAM DEFEAT':'გუნდის მარცხი',
  'DRAW':'ფრე','NO RECORD':'რეკორდი არ არის',
  'START 2v2':'დაიწყე 2v2','START 1v1':'დაიწყე 1v1',
  'WAITING FOR A FRIEND':'ველოდებით მეგობარს',
  'MATCH STARTS WHEN ALL FOUR JOIN':'მატჩი დაიწყება ოთხივეს შემოსვლისას',
  'MATCH IS STARTING':'მატჩი იწყება',
  'START PLAYING':'თამაშის დაწყება','DONE':'დასრულება',
  'FIND OPPONENT':'მეტოქის მოძებნა','▶  START MATCH':'▶  მატჩის დაწყება',
  'Loading board…':'დაფა იტვირთება…','Loading private match…':'პირადი მატჩი იტვირთება…',
  'Loading…':'იტვირთება…',
  'Meadow Arena':'მინდვრის არენა',
  'EASY':'მარტივი','MEDIUM':'საშუალო','HARD':'რთული',
  'Easy':'მარტივი','Medium':'საშუალო','Hard':'რთული',
  'Journey':'მოგზაურობა','Classic records':'კლასიკის რეკორდები',
  'BUY':'ყიდვა','EQUIP':'აღჭურვა','CLAIMED':'მიღებულია',
  'Battle Pass + 500 Diamonds + 2,500 Gold':
    'საბრძოლო პასი + 500 ბრილიანტი + 2,500 ოქრო',
  'VIP':'VIP','XP':'გამოცდილება',
  'Match started':'მატჩი დაიწყო',
  'Invalid promo code':'პრომო კოდი არასწორია',
  'This promo code was already used':'ეს პრომო კოდი უკვე გამოყენებულია',
  'Promo codes are unavailable in this build':'ამ ვერსიაში პრომო კოდები მიუწვდომელია',
  'Name updated':'სახელი შეიცვალა',
  'Name must be 3–20 characters':'სახელი 3–20 სიმბოლოსგან უნდა შედგებოდეს',
  'That is already your name':'ეს უკვე შენი სახელია',
  'Buy a Name Change Card to change your name again':
    'სახელის ხელახლა შესაცვლელად შეიძინე ბარათი',
  'Name Change Card used':'სახელის შეცვლის ბარათი გამოყენებულია',
  'Name Change Card added':'სახელის შეცვლის ბარათი დაემატა',
  'Need 100 Diamonds':'საჭიროა 100 ბრილიანტი',
  'Need 1,000 gold':'საჭიროა 1,000 ოქრო',
  'Character equipped':'პერსონაჟი აღიჭურვა',
  'Board equipped for Classic':'დაფა არჩეულია კლასიკისთვის',
  'Daily reward is available tomorrow':'დღიური ჯილდო ხვალ იქნება ხელმისაწვდომი',
  'Mystery Box opens tomorrow':'საიდუმლო ყუთი ხვალ გაიხსნება',
  'Store checkout is not configured yet':'მაღაზიის გადახდა ჯერ არ არის ჩართული',
  'Friend already saved':'მეგობარი უკვე შენახულია',
  'Friend removed':'მეგობარი წაიშალა',
  'That is your own player code':'ეს შენი მოთამაშის კოდია',
  'Already in your friends list':'ეს მოთამაშე უკვე მეგობრებშია',
  'Invite already prepared':'მოსაწვევი უკვე მომზადებულია',
  'Friend code saved on this device':'მეგობრის კოდი ამ მოწყობილობაზე შეინახა',
  'Invite prepared locally. Share it to send it.':
    'მოსაწვევი მზადაა. გასაგზავნად გააზიარე.',
  'Invite removed':'მოსაწვევი წაიშალა',
  '12×22 board · opponent search starts next':'12×22 დაფა · შემდეგ მეტოქის ძიება დაიწყება',
  '2v2 Team Match':'2v2 გუნდური მატჩი',
  'CHOOSE YOUR MATCH BONUSES':'აირჩიე მატჩის ბონუსები',
  'CLAIM REWARD':'ჯილდოს მიღება','CLAIM TODAY':'დღევანდელის მიღება',
  'CLAIMED TODAY':'დღეს უკვე მიღებულია','CLEAR 75% OF SHARED ZONE':
    'გახსენი საერთო ზონის 75%','CLEAR SHARED ZONE':'გახსენი საერთო ზონა',
  'Center not reached':'ცენტრამდე ჯერ ვერ მიაღწიე',
  'Choose a difficulty and play immediately':'აირჩიე სირთულე და მაშინვე ითამაშე',
  'Claim today’s login reward':'მიიღე დღევანდელი შესვლის ჯილდო',
  'Classic Minesweeper':'კლასიკური მაინსვიფერი',
  'Clear the island to unlock the next stage':'გაწმინდე კუნძული შემდეგი ეტაპის გასახსნელად',
  'Close offer':'შეთავაზების დახურვა',
  'Completed        Current        Locked':'დასრულებული        მიმდინარე        ჩაკეტილი',
  'Connection unavailable':'კავშირი მიუწვდომელია',
  'Could not accept request. Try again.':'მოთხოვნა ვერ მივიღეთ. სცადე ხელახლა.',
  'Could not join room':'ოთახში შესვლა ვერ მოხერხდა',
  'Could not send request. Try again.':'მოთხოვნა ვერ გაიგზავნა. სცადე ხელახლა.',
  'Current balance ·':'მიმდინარე ბალანსი ·',
  'DIAMOND PACKS':'ბრილიანტების ნაკრებები',
  'Daily Login Reward':'დღიური შესვლის ჯილდო',
  'ENTER AGAIN · 2,000 GOLD':'ხელახლა შესვლა · 2,000 ოქრო',
  'ENTER · 2,000 GOLD':'შესვლა · 2,000 ოქრო',
  'Earn more RP':'მოიპოვე მეტი სარეიტინგო ქულა',
  'Enter another player code like GH-123456':'შეიყვანე სხვა მოთამაშის კოდი, მაგალითად GH-123456',
  'FACEBOOK REWARD · COMING SOON':'Facebook ჯილდო · მალე',
  'Facebook sharing needs a configured URL and reward verification.':
    'Facebook გაზიარებას მისამართი და ჯილდოს გადამოწმება სჭირდება.',
  'Fastest win':'ყველაზე სწრაფი მოგება',
  'Finding 2v2 players':'2v2 მოთამაშეების ძიება',
  'Flag one mine safely':'მონიშნე ერთი ნაღმი დროშით',
  'Friend request sent':'მეგობრობის მოთხოვნა გაიგზავნა',
  'Friend server unavailable · retrying':'მეგობრების სერვერი მიუწვდომელია · ხელახლა ვცდით',
  'GO TO MISSION':'მისიაზე გადასვლა','GOLD PACKS':'ოქროს ნაკრებები',
  'Game server is offline':'თამაშის სერვერი გამორთულია',
  'Global, local and friends rankings':'გლობალური, ადგილობრივი და მეგობრების რეიტინგი',
  'How data is used':'როგორ გამოიყენება მონაცემები',
  'How game data is stored and used':'როგორ ინახება და გამოიყენება თამაშის მონაცემები',
  'Jump sound:':'ნახტომის ხმა:','Match start sound:':'მატჩის დაწყების ხმა:',
  'LOCKED · Clear the previous island to unlock':
    'ჩაკეტილია · გასახსნელად წინა კუნძული დაასრულე',
  'Learn the tiles, flags and zones':'ისწავლე უჯრები, დროშები და ზონები',
  'Live leaderboard is unavailable in this build.':
    'ამ ვერსიაში ცოცხალი ლიდერბორდი მიუწვდომელია.',
  'Mark a bomb':'ბომბის მონიშვნა','Mark bomb':'მონიშნე ბომბი',
  'More bombs':'მეტი ბომბი','My character':'ჩემი პერსონაჟი',
  'Mystery Box':'საიდუმლო ყუთი','No active entry':'აქტიური მონაწილეობა არ არის',
  'No live results yet.':'ცოცხალი შედეგები ჯერ არ არის.',
  'No ranked friends found yet.':'რეიტინგული მეგობრები ჯერ არ მოიძებნა.',
  'OPEN MYSTERY BOX':'საიდუმლო ყუთის გახსნა','OPENED TODAY':'დღეს უკვე გახსნილია',
  'Online 2v2 needs the game server.':'ონლაინ 2v2-ს თამაშის სერვერი სჭირდება.',
  'Online features':'ონლაინ ფუნქციები',
  'Online friend requests are live':'ონლაინ მეგობრობის მოთხოვნები ჩართულია',
  'Online match continues while Settings is open.':
    'პარამეტრებში ყოფნისას ონლაინ მატჩი გრძელდება.',
  'Open 75% to reach the center':'ცენტრამდე მისასვლელად გახსენი 75%',
  'Open four safe tiles':'გახსენი ოთხი უსაფრთხო უჯრა',
  'Open the first tile':'გახსენი პირველი უჯრა',
  'PLAY NEXT ROUND':'შემდეგი რაუნდი','PREMIUM ACTIVE':'პრემიუმი აქტიურია',
  'PRIVATE ROOM':'პირადი ოთახი','Policy status':'პოლიტიკის სტატუსი',
  'Power up your collection and unlock island boards.':
    'გაამდიდრე კოლექცია და გახსენი კუნძულების დაფები.',
  'Premium track':'პრემიუმ ჯილდოები',
  'Preparing practice match':'სავარჯიშო მატჩი მზადდება',
  'Preparing the arena…':'არენა მზადდება…',
  'RANKED LOSS':'რეიტინგული მარცხი','RANKED WIN':'რეიტინგული მოგება',
  'RIVAL 40%':'მეტოქე 40%','RIVAL ZONE LOCKED':'მეტოქის ზონა ჩაკეტილია',
  'Ranked 1v1 and 2v2 results':'რეიტინგული 1v1 და 2v2 შედეგები',
  'Ranked · choose bonuses':'რეიტინგული · აირჩიე ბონუსები',
  'Rare heroes and premium rewards await.':'იშვიათი გმირები და პრემიუმ ჯილდოები გელოდება.',
  'Reach the center':'მიაღწიე ცენტრს','Read the clues':'წაიკითხე მინიშნებები',
  'Rewarded ads are not configured yet.':'ჯილდოიანი რეკლამები ჯერ არ არის ჩართული.',
  'Rival character':'მეტოქის პერსონაჟი',
  'Rival reached the center first':'მეტოქე ცენტრს პირველი მიაღწია',
  'Rival starts here':'მეტოქე აქ იწყებს',
  'SHARE ON FACEBOOK':'Facebook-ზე გაზიარება','SHARED 20%':'საერთო 20%',
  'Safe tiles open · bomb marked':'უსაფრთხო უჯრები გახსნილია · ბომბი მონიშნულია',
  'Score fairly':'სამართლიანი ქულები',
  'Server unavailable · retrying automatically':'სერვერი მიუწვდომელია · ხელახლა ვცდით',
  'Share opened. The reward will unlock after the server verifies the post.':
    'გაზიარება გაიხსნა. ჯილდო სერვერის შემოწმების შემდეგ გაიხსნება.',
  'Small minefield':'პატარა ნაღმიანი დაფა',
  'Solo match paused while Settings is open.':
    'პარამეტრებში ყოფნისას სოლო მატჩი დაპაუზებულია.',
  'Solo match paused.':'სოლო მატჩი დაპაუზებულია.',
  'Start with an extra life':'დაიწყე დამატებითი სიცოცხლით',
  'Store checkout needs product IDs before purchases can be enabled.':
    'შეძენების ჩასართავად საჭიროა მაღაზიის პროდუქტის ID-ები.',
  'Store checkout opens when the App Store and Google Play product IDs are connected.':
    'შეძენები ჩაირთვება App Store-ისა და Google Play-ის პროდუქტის ID-ების მიბმის შემდეგ.',
  'Store currency':'თამაშის ვალუტა','TEAM LOSS':'გუნდის მარცხი',
  'The match keeps running.':'მატჩი გრძელდება.',
  'Today’s reward is in your wallet':'დღევანდელი ჯილდო შენს ბალანსზეა',
  'Top ranked players':'საუკეთესო რეიტინგული მოთამაშეები',
  'Tournament complete':'ტურნირი დასრულდა',
  'Two players, one board':'ორი მოთამაშე, ერთი დაფა',
  'UNLOCK PREMIUM · $4.99':'პრემიუმის გახსნა · $4.99',
  'Unlock after 75% of your side':'გაიხსნება შენი მხარის 75%-ის შემდეგ',
  'Welcome, Explorer':'კეთილი იყოს შენი მობრძანება, მკვლევარო',
  'What stays on your device':'რა ინახება მოწყობილობაზე',
  'Win the board':'მოიგე დაფა','You and your saved friends':'შენ და შენი მეგობრები',
  'You reached the center first':'ცენტრს შენ მიაღწიე პირველი',
  'Your choices':'შენი არჩევანი',
  'Avoid bombs':'მოერიდე ბომბებს','Balanced challenge':'დაბალანსებული გამოწვევა',
  'Bonus coins':'დამატებითი ოქრო',
  'A bomb stuns you and consumes an attempt. The rival keeps playing during the stun. The countdown starts both sides together.':
    'ბომბი გაბრუებს და ერთ ცდას გაკარგვინებს. ამ დროს მეტოქე თამაშს აგრძელებს. უკუთვლა ორივესთვის ერთად იწყება.',
  'A number counts bombs in the eight tiles touching it, including diagonals. An empty tile has no adjacent bombs.':
    'რიცხვი აჩვენებს მის გარშემო რვა უჯრაში ბომბების რაოდენობას, დიაგონალების ჩათვლით. ცარიელ უჯრას მეზობელი ბომბი არ აქვს.',
  'Hold a hidden tile, right click on desktop, or use Flag mode. A flag marks your deduction; it does not open the tile.':
    'დროშის დასასმელად ხანგრძლივად შეეხე დახურულ უჯრას, კომპიუტერზე მარჯვენა ღილაკი გამოიყენე ან დროშის რეჟიმი ჩართე. დროშა უჯრას არ ხსნის.',
  'Opening a numbered tile gives its number in points. An empty tile gives 0.3. Flags give no points. The higher score wins when every safe tile is open.':
    'რიცხვიანი უჯრა შესაბამის ქულას გაძლევს, ცარიელი — 0.3-ს. დროშას ქულა არ მოაქვს. ყველა უსაფრთხო უჯრის გახსნის შემდეგ მეტი ქულის მქონე იმარჯვებს.',
  'Reveal 75% of the safe tiles in the shared center to enter your rival’s zone. The timer and both scores stay visible.':
    'მეტოქის ზონაში შესასვლელად საერთო ცენტრის უსაფრთხო უჯრების 75% გახსენი. დრო და ორივე ქულა მუდმივად ჩანს.',
  'Reveal 75% of the safe tiles in your own zone to unlock the shared center. Reaching it first wins a tie.':
    'საერთო ცენტრის გასახსნელად შენი ზონის უსაფრთხო უჯრების 75% გახსენი. ფრის შემთხვევაში ცენტრში პირველი მისული იმარჯვებს.',
  'Reveal every safe tile. You do not need to flag every bomb. If you hit a bomb, use an available revive or try again.':
    'გახსენი ყველა უსაფრთხო უჯრა. ყველა ბომბის მონიშვნა საჭირო არ არის. ბომბზე მოხვედრისას გამოიყენე გაცოცხლება ან თავიდან სცადე.',
  'Tap a hidden tile to reveal it. The first reveal is safe. Open several tiles quickly; the effect never locks the board.':
    'დახურულ უჯრას შეეხე გასახსნელად. პირველი გახსნა უსაფრთხოა. უჯრები სწრაფად გახსენი — ეფექტი დაფას არ ბლოკავს.',
  'Tap a safe tile to open it':'შეეხე უსაფრთხო უჯრას მის გასახსნელად',
  'Hold the bottom right tile to flag the bomb':'ქვედა მარჯვენა უჯრას ხანგრძლივად შეეხე ბომბის მოსანიშნად',
  'You begin at the bottom; your rival begins at the top. The board has your 40% zone, a shared 20% center, and the rival 40% zone.':
    'შენ ქვემოდან იწყებ, მეტოქე — ზემოდან. დაფა იყოფა შენს 40%-იან ზონად, საერთო 20%-იან ცენტრად და მეტოქის 40%-იან ზონად.',
  'Your own revealed tiles determine the win bonus: under 60% earns normal RP, 60–89% earns ×3, and 90% or more earns ×9. Your rival’s openings do not count.':
    'მოგების ბონუსს შენ მიერ გახსნილი უჯრები განსაზღვრავს: 60%-მდე ჩვეულებრივი ქულა, 60–89%-ზე ×3 და 90%-დან ×9. მეტოქის გახსნილი უჯრები არ ითვლება.',
  'Ads and sign-in':'რეკლამები და შესვლა',
  'The game saves your player code, chosen name, progress, currency, equipment, settings, missions and match history in local app storage so you can resume play.':
    'თამაში შენს კოდს, სახელს, პროგრესს, ვალუტას, აღჭურვილობას, პარამეტრებს, მისიებსა და მატჩების ისტორიას მოწყობილობაზე ინახავს, რომ თამაში გააგრძელო.',
  'When the development server is configured, ranked results send your player code, chosen name, character, region, match result and rating data to the leaderboard service. Friend requests use player codes. Private rooms send player codes, names, selected characters and moves to the room server and other room players.':
    'სატესტო სერვერთან კავშირისას ლიდერბორდს ეგზავნება მოთამაშის კოდი, სახელი, პერსონაჟი, რეგიონი და მატჩის შედეგი. მეგობრობის მოთხოვნები კოდებს იყენებს. პირადი ოთახები სერვერსა და სხვა მოთამაშეებს უგზავნის კოდებს, სახელებს, პერსონაჟებსა და სვლებს.',
  'This information supports game progress, matching, room play, friend requests and leaderboards. A public leaderboard can show your chosen name, character, region and rank.':
    'ეს მონაცემები საჭიროა პროგრესისთვის, მატჩებისთვის, ოთახებისთვის, მეგობრობის მოთხოვნებისა და ლიდერბორდისთვის. საჯარო ლიდერბორდზე შეიძლება გამოჩნდეს შენი სახელი, პერსონაჟი, რეგიონი და რანგი.',
  'You can change your player name and character in the game. Removing the app’s local data removes the local profile. Server-side deletion and account export are not yet available in this development build.':
    'თამაშში შეგიძლია სახელისა და პერსონაჟის შეცვლა. აპის ლოკალური მონაცემების წაშლა ლოკალურ პროფილსაც შლის. სერვერზე წაშლა და ანგარიშის ექსპორტი ამ სატესტო ვერსიაში ჯერ არ არის.',
  'Rewarded ads and Google sign-in are not connected in this build. The game does not grant an ad reward until an ad provider confirms completion. If those services are added, this notice must be updated before release.':
    'ამ ვერსიაში ჯილდოიანი რეკლამა და Google-ით შესვლა არ არის მიერთებული. რეკლამის ჯილდო არ გაიცემა, სანამ პროვაიდერი ნახვას არ დაადასტურებს. ამ სერვისების დამატებისას პოლიტიკაც განახლდება.',
  'This is an in-app development privacy notice. The game operator must add a contact address, hosting details, retention periods and a public policy URL before store release.':
    'ეს აპის შიდა სატესტო კონფიდენციალურობის შეტყობინებაა. საჯარო გამოშვებამდე საჭიროა საკონტაქტო მისამართი, ჰოსტინგის დეტალები, შენახვის ვადები და საჯარო პოლიტიკის ბმული.',
};

export function translate(value:string,language:'ka'|'ru'='ka'):string{
  const trimmed=value.trim();
  const translated=(language==='ka'?georgian:russian)[trimmed];
  if(translated)return value.replace(trimmed,translated);
  if(language==='ru'){
    let profile=trimmed.match(/^Local profile · (.*)$/);
    if(profile)return `Локальный профиль · ${profile[1]}`;
    profile=trimmed.match(/^(\d+) free changes left · (\d+) Name Change Cards$/);
    if(profile)return `Бесплатных смен: ${profile[1]} · карт смены имени: ${profile[2]}`;
    let match=trimmed.match(/^Promo claimed: \+([\d,]+) gold · \+([\d,]+) diamonds$/);
    if(match)return `Промонаграда: +${match[1]} золота · +${match[2]} алмазов`;
    match=trimmed.match(/^Need ([\d,]+) more (gold|diamonds)$/);
    if(match)return `Нужно ещё ${match[1]} ${match[2]==='gold'?'золота':'алмазов'}`;
    match=trimmed.match(/^Daily reward: \+([\d,]+) gold$/);
    if(match)return `Ежедневная награда: +${match[1]} золота`;
    match=trimmed.match(/^Mission complete: \+([\d,]+) (diamonds|gold)$/);
    if(match)return `Задание выполнено: +${match[1]} ${match[2]==='gold'?'золота':'алмазов'}`;
    match=trimmed.match(/^Victory! \+([\d,]+) gold · \+([\d,]+) XP/);
    if(match)return trimmed.replace(/^Victory! \+([\d,]+) gold · \+([\d,]+) XP/,
      `Победа! +${match[1]} золота · +${match[2]} опыта`);
    match=trimmed.match(/^Defeat \+([\d,]+) gold · \+([\d,]+) XP/);
    if(match)return trimmed.replace(/^Defeat \+([\d,]+) gold · \+([\d,]+) XP/,
      `Поражение · +${match[1]} золота · +${match[2]} опыта`);
    match=trimmed.match(/^THEME (\d+)$/);
    if(match)return `ТЕМА ${match[1]}`;
    match=trimmed.match(/^BUY · ([\d,]+)$/);
    if(match)return `КУПИТЬ · ${match[1]}`;
    return value;
  }
  let profile=trimmed.match(/^Local profile · (.*)$/);
  if(profile)return `ლოკალური პროფილი · ${profile[1]}`;
  profile=trimmed.match(/^(\d+) free changes left · (\d+) Name Change Cards$/);
  if(profile)return `უფასო ცვლილება დარჩა: ${profile[1]} · სახელის შეცვლის ბარათი: ${profile[2]}`;
  let match=trimmed.match(/^Promo claimed: \+([\d,]+) gold · \+([\d,]+) diamonds$/);
  if(match)return `პრომო ჯილდო: +${match[1]} ოქრო · +${match[2]} ბრილიანტი`;
  match=trimmed.match(/^Need ([\d,]+) more (gold|diamonds)$/);
  if(match)return `კიდევ ${match[1]} ${match[2]==='gold'?'ოქრო':'ბრილიანტი'} გჭირდება`;
  match=trimmed.match(/^Daily reward: \+([\d,]+) gold$/);
  if(match)return `დღიური ჯილდო: +${match[1]} ოქრო`;
  match=trimmed.match(/^Mission complete: \+([\d,]+) (diamonds|gold)$/);
  if(match)return `მისია შესრულდა: +${match[1]} ${match[2]==='gold'?'ოქრო':'ბრილიანტი'}`;
  match=trimmed.match(/^Victory! \+([\d,]+) gold · \+([\d,]+) XP/);
  if(match)return trimmed.replace(/^Victory! \+([\d,]+) gold · \+([\d,]+) XP/,
    `გამარჯვება! +${match[1]} ოქრო · +${match[2]} გამოცდილება`);
  match=trimmed.match(/^Defeat \+([\d,]+) gold · \+([\d,]+) XP/);
  if(match)return trimmed.replace(/^Defeat \+([\d,]+) gold · \+([\d,]+) XP/,
    `მარცხი · +${match[1]} ოქრო · +${match[2]} გამოცდილება`);
  match=trimmed.match(/^THEME (\d+)$/);
  if(match)return `თემა ${match[1]}`;
  match=trimmed.match(/^BUY · ([\d,]+)$/);
  if(match)return `ყიდვა · ${match[1]}`;
  return value;
}
