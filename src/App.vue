<template>
<ion-app>
  <ion-page id="main-content">

  <div id="audio-videos">
    <audio id="myAudio" playsinline src="">
     <!-- <audio id="myAudio" controls src=""> -->
    </audio>
  </div>

  <div v-if="showState == SHOW_START_ASR" :key="showTrigger">
    <StartASRView :startASRStatus="startASRStatus" :startASRStatusTrigger="startASRStatusTrigger"
            @where-next="whereNext"
            ></StartASRView>
  </div>

  <!-- the store apps: the phone's language, if its speech model isn't there yet -->
  <NativeLanguageView v-if="showState == SHOW_NATIVE_LANGUAGE" :language="languageInUse"
            @settled="nativeLanguageSettled"></NativeLanguageView>

  <div v-if="showState == SHOW_MAIN" :key="showTrigger">
    <MainMenuView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext" @attempt-audio-resume="attemptAudioResume" @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
                  :welcomeMessage="mainScreenMessage"
                  >
    </MainMenuView>
  </div>
  <!-- Fun Screen, the kids' version: in place of the main menu -->
  <div v-if="showState == SHOW_KIDS" :key="showTrigger">
    <KidsView @where-next="whereNext" />
  </div>
  <div v-if="showState == SHOW_VISUALIZATION_MENU" :key="showTrigger">
    <VisualizationMenuView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </VisualizationMenuView>
  </div>
  <div v-if="showState == SHOW_WHO_GUARDS_WHOM" :key="showTrigger">
    <WhoGuardsWhomView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </WhoGuardsWhomView>
  </div>
  <div v-if="showState == SHOW_STATIC_BOARD" :key="showTrigger">
    <StaticBoardView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </StaticBoardView>
  </div>
  <div v-if="showState == SHOW_MOVE_FOLLOWING" :key="showTrigger">
    <MoveFollowingView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :source="moveFollowingSource"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </MoveFollowingView>
  </div>
  <div v-if="showState == SHOW_PUZZLES" :key="showTrigger">
    <PuzzleView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :exercise="puzzleExercise"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </PuzzleView>
  </div>
  <div v-if="showState == SHOW_PUZZLE_MENU" :key="showTrigger">
    <PuzzleMenuView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </PuzzleMenuView>
  </div>
  <div v-if="showState == SHOW_WHATS_NEW" :key="showTrigger">
    <WhatsNewView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </WhatsNewView>
  </div>
  <div v-if="showState == SHOW_PUZZLE_HISTORY" :key="showTrigger">
    <PuzzleHistoryView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </PuzzleHistoryView>
  </div>
  <div v-if="showState == SHOW_ENGINE_MENU" :key="showTrigger">
    <EngineMenuView @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </EngineMenuView>
  </div>
  <div v-if="showState == SHOW_VERBAL_PLAY" :key="showTrigger">
    <VerbalPlayView  
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </VerbalPlayView>
  </div>
   <div v-if="showState == SHOW_FRIEND_PLAY" :key="showTrigger">
    <FriendPlayView  
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger">
    </FriendPlayView>
  </div>
  <div v-if="showState == SHOW_GAME_HISTORY" :key="showTrigger">
    <GameHistoryView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
  </GameHistoryView>
  </div>
  <div v-if="showState == SHOW_GAME_REVIEW" :key="showTrigger">
    <GameReviewView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </GameReviewView>
  </div>

  <div v-if="showState == SHOW_ACCOUNT_MENU" :key="showTrigger">
    <AccountMenuView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
                  :kidsVersion="accountMenuAtKids"
      >
    </AccountMenuView>
  </div>
  <div v-if="showState == SHOW_PROFILES" :key="showTrigger">
    <ProfilesView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </ProfilesView>
  </div>
  <div v-if="showState == SHOW_BOARD_PREFERENCES" :key="showTrigger">
    <BoardPreferencesView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </BoardPreferencesView>
  </div>
  <div v-if="showState == SHOW_EXPLORER" :key="showTrigger">
    <ExplorerView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </ExplorerView>
  </div>
  <div v-if="showState == SHOW_OPENINGS_MENU" :key="showTrigger">
    <OpeningsMenuView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </OpeningsMenuView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRES" :key="showTrigger">
    <RepertoireManagerView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </RepertoireManagerView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRE_BUILD" :key="showTrigger">
    <ExplorerView :repertoireId="currentId()"
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </ExplorerView>
  </div>
  <div v-if="showState == SHOW_REVIEW_GAMES" :key="showTrigger">
    <ReviewGamesView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </ReviewGamesView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRE_CHECK" :key="showTrigger">
    <RepertoireCheckView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </RepertoireCheckView>
  </div>
  <div v-if="showState == SHOW_MY_GAMES_ANALYSIS" :key="showTrigger">
    <ExplorerView :myGames="true"
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </ExplorerView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRE_DRILL" :key="showTrigger">
    <DrillView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </DrillView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRE_PRACTICE" :key="showTrigger">
    <PracticeView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </PracticeView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRE_TREE" :key="showTrigger">
    <TreeViewerView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </TreeViewerView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRE_EXPORT" :key="showTrigger">
    <RepertoireExportView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </RepertoireExportView>
  </div>
  <div v-if="showState == SHOW_REPERTOIRE_IMPORT" :key="showTrigger">
    <RepertoireImportView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </RepertoireImportView>
  </div>
  <div v-if="showState == SHOW_LEARN_MENU" :key="showTrigger">
    <LearnMenuView :menu="learnMenu"
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </LearnMenuView>
  </div>
  <div v-if="showState == SHOW_ENDGAMES" :key="showTrigger">
    <EndgameView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </EndgameView>
  </div>
  <div v-if="showState == SHOW_FIRST_STEPS && firstStep.endsWith('game')" :key="showTrigger">
    <PawnGameView :full="firstStep == 'firstgame'"
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </PawnGameView>
  </div>
  <div v-if="showState == SHOW_FIRST_STEPS && !firstStep.endsWith('game')" :key="showTrigger">
    <FirstStepsView :what="firstStep"
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </FirstStepsView>
  </div>
  <div v-if="showState == SHOW_LESSONS" :key="showTrigger">
    <LessonsView :bookId="lessonsBook"
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </LessonsView>
  </div>
  <div v-if="showState == SHOW_EXERCISES" :key="showTrigger">
    <ExercisesView :start="exerciseStart"
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </ExercisesView>
  </div>
  <div v-if="showState == SHOW_LEARN_WITH_COACH" :key="showTrigger">
    <LearnWithCoachView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </LearnWithCoachView>
  </div>
  <div v-if="showState == SHOW_MY_GAMES" :key="showTrigger">
    <MyGamesView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </MyGamesView>
  </div>
  <div v-if="showState == SHOW_DATA_MOVED" :key="showTrigger">
    <DataMovedView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </DataMovedView>
  </div>
  <div v-if="showState == SHOW_STAY_IN_TOUCH" :key="showTrigger">
    <StayInTouchView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </StayInTouchView>
  </div>
  <div v-if="showState == SHOW_DATA_MENU" :key="showTrigger">
    <DataMenuView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </DataMenuView>
  </div>
  <div v-if="showState == SHOW_VOICES_MENU" :key="showTrigger">
    <VoicesMenuView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </VoicesMenuView>
  </div>
  <div v-if="showState == SHOW_LOG_ON" :key="showTrigger">
    <LoginView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </LoginView>
  </div>
  <div v-if="showState == SHOW_LOG_OFF" :key="showTrigger">
    <LogoffView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </LogoffView>
  </div>
  <div v-if="showState == SHOW_REGISTER" :key="showTrigger">
    <RegisterView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </RegisterView>
  </div>


  <div v-if="showState == SHOW_DELETE_ACCOUNT" :key="showTrigger">
    <DeleteAccountView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </DeleteAccountView>
  </div>

   <div v-if="showState == SHOW_EMAIL_VERIFY" :key="showTrigger">
    <EmailVerifyView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
      >
    </EmailVerifyView>
  </div>

  <div v-if="showState == SHOW_SELECT_VOICES" :key="showTrigger">
    <SelectVoicesView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeakFromSelectVoice"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </SelectVoicesView>
  </div>
  <div v-if="showState == SHOW_SELECT_LANGUAGE" :key="showTrigger">
    <SelectLanguageView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </SelectLanguageView>
  </div>

  <div v-if="showState == SHOW_RECOGNIZER_DEMO" :key="showTrigger">
    <RecognizerDemoView
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </RecognizerDemoView>
  </div>
  <div v-if="showState == SHOW_LICHESS_MENU" :key="showTrigger">
    <LichessMenuView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </LichessMenuView>
  </div>
  <div v-if="showState == SHOW_LICHESS_CHALLENGE" :key="showTrigger">
    <LichessChallengeView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </LichessChallengeView>
  </div>
  <div v-if="showState == SHOW_LICHESS_FRIENDS" :key="showTrigger">
    <LichessFriendView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" @string-to-speak="stringToSpeak"
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </LichessFriendView>
  </div>
   <div v-if="showState == SHOW_LICHESS_ARENA" :key="showTrigger">
    <LichessArenaView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </LichessArenaView>
  </div>
   <div v-if="showState == SHOW_LICHESS_OPEN_GAMES" :key="showTrigger">
    <LichessOpenView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </LichessOpenView>
  </div>
  <div v-if="showState == SHOW_LICHESS_PLAY" :key="showTrigger">
    <LichessPlayView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  @string-to-speak="stringToSpeak"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </LichessPlayView>
  </div>
  <div v-if="showState == SHOW_LICHESS_CONNECT" :key="showTrigger">
    <LichessConnectView 
                  @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </LichessConnectView>
  </div>
  <div v-if="showState == SHOW_LANDING_PAGE" :key="showTrigger">
    <DisplayLandingPageView
     @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </DisplayLandingPageView>
  </div>
  <div v-if="showState == SHOW_PASSWORD_RESET" :key="showTrigger">
    <PasswordResetView
     @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </PasswordResetView>
  </div>
  <div v-if="showState == SHOW_EYEGAZE_LANDING || showState == SHOW_EYEGAZE_LANDING_FROM_MAIN" :key="showTrigger">
    <EyeGazeLandingView @where-next="whereNext" :fromMainPage="showState == SHOW_EYEGAZE_LANDING_FROM_MAIN" />
  </div>
  <div v-if="showState == SHOW_NEW_LANDING_PAGE || showState == SHOW_NEW_LANDING_PAGE_FROM_MAIN" :key="showTrigger">
    <ChessVisLandingView v-if="IS_CHESSVIS" @where-next="whereNext"
                  :fromMainPage="showState == SHOW_NEW_LANDING_PAGE_FROM_MAIN">
    </ChessVisLandingView>
    <NewLandingPageView v-else
     @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :fromMainPage="showState == SHOW_NEW_LANDING_PAGE_FROM_MAIN"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </NewLandingPageView>
  </div>
  <div v-if="showState == SHOW_EMAIL_VERIFIED" :key="showTrigger">
    <EmailVerifiedView
     @word-list="newWordList"  @mic-is-muted="setMicrophoneIsMuted" 
                  @where-next="whereNext"
                  :wordsSaid="wordsSaid" :wordsSaidTrigger="wordsSaidTrigger"
    >
    </EmailVerifiedView>
  </div>
  </ion-page>
  <!-- the ChessVis build: an old ChessVis user is told their data now lives on the device -->
  <ChessvisMovedNotice v-if="IS_CHESSVIS" />
  </ion-app>
</template>

// https://stackoverflow.com/questions/61396466/how-to-disable-a-vuejs-router-link

<script setup>
  import { speakWithDeviceVoice, DEVICE_VENDOR } from '@/composables/deviceVoices.js'
  import { NATIVE_ACTIONS, inNativeApp, nativeListens, nativeListen, nativeStopListening,
           nativeResumeListening, onNativeHeard, nativeReload,
           nativeSwitchesLanguages, deviceLocale } from '@/composables/nativeBridge.js'
  import { requestNativeLanguage } from '@/composables/nativeLanguage.js'
  import { speechModel, supportedLanguage } from '@/composables/speechModels.mjs'
  import { espeakWavUrl, preloadEspeak } from '@/composables/espeakVoice.js'
  import { isReturnFromLichess, LICHESS_RETURN_ACTION, listenForAppReturns } from '@/composables/lichessLogin.js'
  import { LICHESS_INVITE_ACTION, isLichessUsername, setLichessInvite, lichessInviteDestination } from '@/composables/lichessInvite.js'

  import { setInterval, setTimeout, clearInterval, clearTimeout } from 'requestanimationframe-timer';
  import { useGetData, generateErrorAlertText } from '@/composables/getData.js'

    import { IonApp, IonRouterOutlet , IonPage, menuController } from '@ionic/vue';

  import { getPlatforms } from '@ionic/vue';

  import TopLine from '@/components/TopLine.vue'
  import { useConnectionStore } from '@/stores/connectionStore';
  import { ref, watch, onMounted, onUnmounted , onBeforeUnmount, getCurrentInstance, defineAsyncComponent } from 'vue'
  import { useWindowSizeStore } from '@/stores/windowSizeStore';
  import { usePwaStore } from '@/stores/pwaStore';

  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { describeScreen, screenChanged } from '@/composables/appUpdate.js'
  import { rememberScreen, screenToResume } from '@/composables/resumeScreen.js'
  import { noteScreen, pingIfNewDay } from '@/composables/usagePing.js'
  import { BOOKS, bookAt } from '@/lessons/books.js'
  import { sendWaitingReport } from '@/composables/importPing.js'

  import { translateEnglishWords, translateForeignWords, setTranslationLanguage, translatePhrase } from '@/composables/translation';
  import { getCompleteWordlist } from "@/composables/translationText";

  import MainMenuView from '@/views/MainMenuView.vue';
  import EngineMenuView from '@/views/Engines/EngineMenuView.vue';
  import VisualizationMenuView from '@/views/Visualization/VisualizationMenuView.vue';
  import WhoGuardsWhomView from '@/views/Visualization/WhoGuardsWhomView.vue';
  import StaticBoardView from '@/views/Visualization/StaticBoardView.vue';
  import MoveFollowingView from '@/views/Visualization/MoveFollowingView.vue';
  import PuzzleView from '@/views/Puzzles/PuzzleView.vue';
  import PuzzleMenuView from '@/views/Puzzles/PuzzleMenuView.vue';
  import PuzzleHistoryView from '@/views/Puzzles/PuzzleHistoryView.vue';
  import WhatsNewView from '@/views/WhatsNewView.vue';
  import VerbalPlayView from '@/views/Engines/VerbalPlayView.vue';
  import FriendPlayView from '@/views/Engines/FriendPlayView.vue';
  import GameHistoryView from '@/views/Engines/GameHistoryView.vue';
  import GameReviewView from '@/views/Engines/GameReviewView.vue';
  import AccountMenuView from '@/views/Account/AccountMenuView.vue';
  import LichessMenuView from '@/views/Lichess/LichessMenuView.vue';
  import LichessChallengeView from '@/views/Lichess/LichessChallengeView.vue';
  import LichessFriendView from '@/views/Lichess/LichessFriendView.vue';
  import LichessArenaView from '@/views/Lichess/LichessArenaView.vue';
  import LichessOpenView from '@/views/Lichess/LichessOpenView.vue';
  import LichessPlayView from '@/views/Lichess/LichessPlayView.vue';
  import LichessConnectView from '@/views/Lichess/LichessConnectView.vue';

  import LoginView from '@/views/Account/LoginView.vue';
  import LogoffView from '@/views/Account/LogoffView.vue';
  import RegisterView from '@/views/Account/RegisterView.vue';
  import SelectVoicesView from '@/views/Account/SelectVoicesView.vue';
  import VoicesMenuView from '@/views/Account/VoicesMenuView.vue';
  import DataMenuView from '@/views/Account/DataMenuView.vue';
  import StayInTouchView from '@/views/Account/StayInTouchView.vue';
  import DataMovedView from '@/views/DataMovedView.vue';
  import ProfilesView from '@/views/Account/ProfilesView.vue';
  import RepertoireCheckView from '@/views/Openings/RepertoireCheckView.vue';
  import ReviewGamesView from '@/views/Openings/ReviewGamesView.vue';
  import ExplorerView from '@/views/Openings/ExplorerView.vue';
  import OpeningsMenuView from '@/views/Openings/OpeningsMenuView.vue';
  import RepertoireManagerView from '@/views/Openings/RepertoireManagerView.vue';
  import DrillView from '@/views/Openings/DrillView.vue';
  import PracticeView from '@/views/Openings/PracticeView.vue';
  import TreeViewerView from '@/views/Openings/TreeViewerView.vue';
  import RepertoireExportView from '@/views/Openings/RepertoireExportView.vue';
  import RepertoireImportView from '@/views/Openings/RepertoireImportView.vue';
  import MyGamesView from '@/views/Openings/MyGamesView.vue';
  import LearnWithCoachView from '@/views/Learn/LearnWithCoachView.vue';
  import LearnMenuView from '@/views/Learn/LearnMenuView.vue';
  import FirstStepsView from '@/views/Learn/FirstStepsView.vue';
  import PawnGameView from '@/views/Learn/PawnGameView.vue';
  import ExercisesView from '@/views/Learn/ExercisesView.vue';
  import EndgameView from '@/views/Learn/EndgameView.vue';
  import { currentId } from '@/composables/repertoireData.js';
  import { startUserData } from '@/composables/dataRules.js';
  import { isReturnFromDropbox, DROPBOX_RETURN_ACTION, startAutoSync } from '@/composables/dropboxSync.js';
  import { kidsLook, lookInLink } from '@/kids/look.js'
  import { setKidsWords } from '@/kids/kidsText.js'
  import SelectLanguageView from '@/views/Account/SelectLanguageView.vue';
  import StartASRView from '@/views/StartASRView.vue';
  import NativeLanguageView from '@/views/NativeLanguageView.vue';
  import DisplayLandingPageView from '@/views/DisplayLandingPageView.vue';
  import NewLandingPageView from '@/views/NewLandingPageView.vue';
  import ChessVisLandingView from '@/views/ChessVisLandingView.vue';   // the ChessVis build's
  import EyeGazeLandingView from '@/views/EyeGazeLandingView.vue';     // EyeGaze Chess's (?a=eyegaze)
  import { IS_CHESSVIS } from '@/composables/appFlavour.js'
  import { autoPullOldChessvis, autoPullRunning, movedNoticeDue } from '@/composables/chessvisImport.js'
  import ChessvisMovedNotice from '@/components/ChessvisMovedNotice.vue'

  import PasswordResetView from '@/views/Urlactions/PasswordResetView.vue';

  // The audio worklet, with the version in its address, as /vosk.js (vite.config.js
  // versioned-public-scripts): a CDN's old copy can't outlive a deploy.
  const RECOGNIZER_PROCESSOR = "recognizer-processor.js?v=" + import.meta.env.VITE_APP_VERSION
  // Vosk comes from the <script src=".../vosk.js"> tag in index.html (global
  // `Vosk`). Do not import "vosk-browser" here: an unused import of it put a
  // second 5.5 MB copy of the recognizer into the main bundle.

  import BoardPreferencesView from '@/views/Account/BoardPreferencesView.vue';
  import EmailVerifiedView from '@/views/Urlactions/EmailVerifiedView.vue';
  import RecognizerDemoView from '@/views/Account/RecognizerDemoView.vue';

  import { verifyMp3NameLanguage } from '@/composables/mp3Support.js'
  import { openMicrophone, setAudioSessionType } from '@/composables/micAudioRoute.js'
  import { tellVoiceMissing } from '@/composables/voicePossible.js'
  import { isEyeGaze, eyeGazeLandingDue, TOUCH_ONLY_LINK } from '@/composables/eyegaze.js'
  import DeleteAccountView from '@/views/Account/DeleteAccountView.vue';
  import EmailVerifyView from '@/views/Account/EmailVerifyView.vue';

  // (its book is big: loaded when it's opened)
  const KidsView = defineAsyncComponent(() => import('@/views/Kids/KidsView.vue'))
  const LessonsView = defineAsyncComponent(() => import('@/views/Learn/LessonsView.vue'))
import { storage } from '@/composables/profileStorage.js'

  var canChangeSize = true

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const pwaStore = usePwaStore();

  // language. if user selected "system" -- empty, then grab the default -- unless not supported
  var languageInUse = connectionStore.getLanguageIncludingSystem
  //languageInUse = "en"
  console.log("system lanaguage",languageInUse)
  if (languageInUse == "")
    languageInUse = supportedLanguage(deviceLocale())
  // the Verbal Chess apps: for this visit, without saving it, so the language chosen
  // elsewhere (and synced) is kept. The first ones listen in English only; the others
  // may still go on in English, when the program starts (settleNativeLanguage)
  if (inNativeApp()) {
    languageInUse = nativeSwitchesLanguages() ? supportedLanguage(languageInUse) : "en"
    connectionStore.languageInUse = languageInUse
  }
  else
    connectionStore.setLanguageInUse(languageInUse)
  console.log("******* language in use",languageInUse)
  setTranslationLanguage(languageInUse)

  // check the voice and language for MP3
  verifyMp3NameLanguage(languageInUse)

  determineDeviceType()

  // force startup info read on program restart
  connectionStore.setLastStartupDate("0")
  
  const windowSizeRef = ref({})
  windowSizeStore.updateStoredWindowSize(window.innerWidth,window.innerHeight)

  const wordsSaid = ref("")
  const wordsSaidTrigger = ref(0)

  // speaking
  var voices = []
  var engineVoiceNumber = -1
  var playerVoiceNumber = -1

  const processWindowSizeChange = debounce(() => windowSizeChange(),250)
  const processVisualPortSizeChange = debounce(() => windowSizeChange(),250)

  const showTrigger = ref(0)

  const SHOW_START_ASR = 99
  const SHOW_NATIVE_LANGUAGE = 109    // the store apps: download the phone's language, or English

  const SHOW_MAIN = 0
  const SHOW_ENGINE_MENU = 1
  const SHOW_VERBAL_PLAY = 2
  const SHOW_FRIEND_PLAY = 3
  const SHOW_GAME_HISTORY = 4
  const SHOW_GAME_REVIEW = 5

  const SHOW_ACCOUNT_MENU = 10
  const SHOW_SELECT_VOICES = 11
  const SHOW_LOG_ON = 12
  const SHOW_REGISTER = 13
  const SHOW_LOG_OFF = 14
  const SHOW_BOARD_PREFERENCES = 15
  const SHOW_VOICES_MENU = 16
  const SHOW_SELECT_LANGUAGE = 17
  const SHOW_RECOGNIZER_DEMO = 18
  const SHOW_DELETE_ACCOUNT = 20
  const SHOW_EMAIL_VERIFY = 21

  const SHOW_LANDING_PAGE = 31
  const SHOW_NEW_LANDING_PAGE = 32
  const SHOW_NEW_LANDING_PAGE_FROM_MAIN = 33
  const SHOW_EYEGAZE_LANDING = 330
  const SHOW_EYEGAZE_LANDING_FROM_MAIN = 331

  const SHOW_PASSWORD_RESET = 40
  const SHOW_EMAIL_VERIFIED = 43

  const SHOW_LICHESS_MENU = 50
  const SHOW_LICHESS_CHALLENGE = 51
  const SHOW_LICHESS_FRIENDS = 52
  const SHOW_LICHESS_ARENA = 53
  const SHOW_LICHESS_OPEN_GAMES = 54
  const SHOW_LICHESS_PLAY = 55
  const SHOW_LICHESS_CONNECT = 56
  const SHOW_VISUALIZATION_MENU = 70
  const SHOW_WHO_GUARDS_WHOM = 71
  const SHOW_STATIC_BOARD = 72
  const SHOW_MOVE_FOLLOWING = 73
  const moveFollowingSource = ref("beginning")     // which Move Following: beginning, random, specific
  const SHOW_PUZZLES = 80
  const SHOW_PUZZLE_MENU = 81
  const SHOW_PUZZLE_HISTORY = 82
  const SHOW_DATA_MENU = 83
  const SHOW_STAY_IN_TOUCH = 100      // Preferences > Stay in Touch (V4)
  const SHOW_DATA_MOVED = 104         // Verbal Chess: the data has moved (old users, until OK)
  const SHOW_REVIEW_GAMES = 101       // My Games: one game explained, its turning points
  const SHOW_LEARN_MENU = 102         // Learn & My Games: My Games, Exercises, Study With Your Coach
  const SHOW_EXERCISES = 103          // Learn & My Games > Exercises: Their Threats, Your Checks, ...
  const SHOW_LESSONS = 106           // Learn & My Games > the interactive books
  const lessonsBook = ref(BOOKS[0].id)
  const SHOW_FIRST_STEPS = 107       // Learn & My Games > First Steps: the squares, a piece alone
  const SHOW_KIDS = 108              // Fun Screen, the kids' version (Preferences > Kids' Version)
  const accountMenuAtKids = ref(false)
  const exerciseStart = ref("")
  const learnMenu = ref("learn")     // (or one under it: "firststeps", "books")
  const firstStep = ref("squares")   // (or "rook", "values" ...: FirstStepsView.vue)
  const SHOW_ENDGAMES = 105          // Learn & My Games > Endgame Trainer
  const SHOW_EXPLORER = 84
  const SHOW_OPENINGS_MENU = 85
  const SHOW_REPERTOIRES = 86
  const SHOW_REPERTOIRE_BUILD = 87
  const SHOW_REPERTOIRE_DRILL = 88
  const SHOW_REPERTOIRE_PRACTICE = 89
  const SHOW_REPERTOIRE_TREE = 90
  const SHOW_REPERTOIRE_EXPORT = 91
  const SHOW_MY_GAMES = 92
  const SHOW_MY_GAMES_ANALYSIS = 93
  const SHOW_LEARN_WITH_COACH = 94
  const SHOW_WHATS_NEW = 95
  const SHOW_REPERTOIRE_IMPORT = 96   // PGN files into repertoires
  const SHOW_PROFILES = 97            // player profiles (Preferences)
  const SHOW_REPERTOIRE_CHECK = 98    // My Games: the games against the repertoires
  const puzzleExercise = ref("puzzles")           // which puzzle exercise: puzzles (more to come)

  const showState = ref(SHOW_START_ASR)

  const currentUrl = window.location.href;
  //console.log("**** CURRENT URL ",currentUrl)
   const urlParams =  new URLSearchParams(window.location.search)
  // ?a=chessvis: touch only, as ChessVis is, kept on this device: voice off (the same as
  // Touch Only on the landing page, or Use Voice: No), straight in with no landing page, now
  // and on later visits (a bookmark, a reload), and EyeGaze Chess off (composables/eyegaze.js).
  // For showing somebody the whole program, the learning screens too, without a microphone
  // question (Henry, Dec 26). The name stays Verbal Chess: ChessVis itself is a build of its
  // own (appFlavour.js), where this does nothing.
  const touchOnlyAsked = !IS_CHESSVIS && urlParams.get("a") == TOUCH_ONLY_LINK
  if (touchOnlyAsked) {
    connectionStore.setUseVoice("no")
    connectionStore.setStartOnLandingPage("no")
  }
  // ?preview=on / ?preview=off: show or hide the features not public yet (on this device)
  if (urlParams.get("preview") == "on" || urlParams.get("preview") == "off")
    connectionStore.setPreview(urlParams.get("preview") == "on")
  // the kids' versions (kids/look.js). Fun Screen takes the main menu's place, and never listens:
  // opened in it, the program skips the microphone (changing to or from it with voice on starts
  // the program again, AccountMenuView)
  // ?ui=fun, ?ui=fun_text or ?ui=original picks one, and goes straight in (no landing page)
  const lookAsked = lookInLink(urlParams.get("ui"))
  if (lookAsked)
    connectionStore.setKidsLook(lookAsked)
  const kidsLookNow = () => connectionStore.getUseServer ? "original" : kidsLook(connectionStore.getLanguageInUse)
  const openedInKids = kidsLookNow() == "screen"
  setKidsWords(kidsLookNow() != "original")
  // Testing eSpeak (a line with no cloud clip), for this visit only, while it's in the
  // address: ?espeak=all (every line) or ?espeak=half (about half the lines). Not kept:
  // an earlier version kept it on the device, so that saved value is cleared.
  try { storage.removeItem("espeakTest") } catch (e) {}
  const espeakTest = ["all", "half"].includes(urlParams.get("espeak")) ? urlParams.get("espeak") : null
  //console.log("***** URL Parameters",urlParams)

  var urlAction = null
  // testing
  //urlAction = "passwordreset"
  //urlAction = "emailverified"
  // storage.setItem("url_v","NzY2NTcyNjk2Njc5MjAyMA--OGZjMWI0NGMwNzFkMjE0ZDZkMmQ5M2Q1YWQ3MzQ1MWIxZTMxZTg4ZQ--")
  // storage.setItem("url_e","henry@conceptual.com")

  //storage.setItem("url_v","NzY2NTcyNjk2Njc5MjAyMA--ZWIyZDY1NTdlNzU4MzYyOTdjODg3OTkyZGI4N2I0YTViYmM4NTlmNQ--")
  //storage.setItem("url_e","henry%40conceptual.com")

  if (urlParams.size > 0) {
    var parametersToDelete = []
    for (const [key, value] of urlParams.entries()) {
      parametersToDelete.push(key)
      if (key == "a")
        urlAction = value
      storage.setItem("url_" + key,value)
    }
    // back from the Lichess sign-in page (?code=...&state=...): finish it on the Lichess Connect screen
    if (urlAction == null && isReturnFromDropbox())
      urlAction = DROPBOX_RETURN_ACTION
    if (urlAction == null && isReturnFromLichess())
      urlAction = LICHESS_RETURN_ACTION
    // ?play=<lichess user>: an invite to play that user (composables/lichessInvite.js)
    if (urlAction == null && isLichessUsername(urlParams.get("play"))) {
      setLichessInvite(urlParams.get("play"))
      urlAction = LICHESS_INVITE_ACTION
    }

    // ?a=server / ?a=standalone switch between the hosted version and the one
    // that works on the device alone, in development only (a production build
    // has one mode). The choice is saved (connectionStore.useServer).
    if (import.meta.env.DEV && (urlAction == "server" || urlAction == "standalone")) {
      connectionStore.setUseServer(urlAction == "server")
      // the voices were checked above for the old mode; check this mode's
      verifyMp3NameLanguage(languageInUse)
    }

    // clear the browser line
    const subdir = (import.meta.env.MODE === 'production') ? "/" : "/"
    history.replaceState(null, "", subdir);
  }
  else {
    // no url options
    storage.setItem("url_a","")
  }

  // (The welcome clip's address is fixed: connectionStore.getWelcomeMp3URL.)

  const startASRStatus = ref("start")
  const startASRStatusTrigger = ref(0)

  // show login, register message when coming back to main screen
  const mainScreenMessage = ref("")

  var recognizer = null
  // Vosk must be told the rate the audio really arrives at, which is the AudioContext's
  // (often 44100, sometimes lower over Bluetooth). A fixed 48000 made Vosk hear 44.1 kHz
  // audio as slowed down, which hurt recognition. Below 16 kHz (a Bluetooth hands-free
  // microphone, as in a car) Vosk hears nothing, so recognizer-processor.js raises the
  // audio to 16 kHz, and the recognizer is made for that.
  function recognizerSampleRate() {
    return Math.max(audioContext?.sampleRate || 48000, 16000)
  }
  // A Bluetooth hands-free microphone (a headset, a car kit) is often quiet, so
  // recognizer-processor.js raises its level. It counts as one when the audio comes
  // at under 16 kHz, or when the microphone reports a call-quality rate (8, 16 or
  // 24 kHz). ?micgain=on raises the level of any microphone, for that visit only.
  const MIC_GAIN_ALWAYS = new URLSearchParams(window.location.search).get("micgain") == "on"
  function micIsHandsFree() {
    if (MIC_GAIN_ALWAYS || (audioContext?.sampleRate || 48000) < 16000)
      return true
    const rate = mediaStream?.getAudioTracks()[0]?.getSettings?.().sampleRate
    return rate > 0 && rate < 44100
  }
  var mediaStream = null
  var recognizerNode = null          // Vosk's AudioWorkletNode, kept across microphone reopenings
  var micSourceNode = null           // the microphone's node feeding recognizerNode
  var channel = null
  var audioContext = null
  var microphoneIsMuted = false
  const currentWordlist = ref("")
  var voskModel = null
  var isInitialized = false  // ← add this flag
  // true once the recognizer's audio is connected (startRecognizerAudio). Until then,
  // hiding the page must not stop Vosk: see the visibilitychange handler.
  var recognizerAudioStarted = false
  var stoppedWhileHidden = false     // the page was hidden and Vosk stopped; restart it when shown
  // In the Android app (nativeBridge.js), its own recognizer listens (English): no model
  // to download, no microphone here. Set when the app starts.
  var nativeListening = false

  console.log("show state here",showState.value)

  function sendReady() {
    //console.log("send ready with delay");
    startASRStatus.value = "ready"
    startASRStatusTrigger.value++
  }

  // **** START Computer Speaking Routines

  function setMicrophoneState(muteMicrophone) {
    //console.log("stream set",muteMicrophone,mediaStream)
    if (mediaStream == null)
      return
    const audioTracks = mediaStream.getAudioTracks();
    audioTracks.forEach(function(track) {
        track.enabled = !muteMicrophone
    });
    //console.log("*** microphone mute state", muteMicrophone)
  }

  // Each entry: { url, text, lang, forOpponent }. url is the clip; with no url (the
  // server has no clip and doesn't make new ones) the text is spoken with the device's
  // voice, and so is a clip that won't play (sayInstead).
  var whatToSayStack = []

  function audioStartedPlaying(event) {
    //console.log("AUDIO STARTED")
    setMicrophoneState(true)
  }
  
  // Every clip in whatToSayStack must eventually finish, or the queue stalls: new
  // announcements only start when the queue was empty, so one stuck clip silenced
  // the rest of the session. A clip finishes on 'ended', on 'error', when play() is
  // refused (iOS does this in home-screen apps), or when a watchdog timer fires.
  const CLIP_START_TIMEOUT_MS = 8000   // longest wait for a clip to start playing
  const CLIP_END_GRACE_MS = 5000       // extra time allowed past a clip's length
  var clipToken = 0                    // identifies the clip currently playing
  var clipWatchdog = null
  const honeybadger = getCurrentInstance()?.appContext.config.globalProperties.$honeybadger

  function clearClipWatchdog() {
    if (clipWatchdog) {
      clearTimeout(clipWatchdog)
      clipWatchdog = null
    }
  }

  // Ends the clip identified by token exactly once, then moves the queue on.
  // Calls for a clip that has already finished are ignored.
  function finishClip(token, problem) {
    if (token !== clipToken)
      return
    clipToken++
    clearClipWatchdog()
    if (problem) {
      console.warn("AUDIO PROBLEM:", problem, whatToSayStack[0])
      // report to Honeybadger (production only) so failures on users' phones show up
      honeybadger?.notify(new Error("Audio clip did not play: " + problem), {
        context: { clip: whatToSayStack[0]?.url, userAgent: navigator.userAgent }
      })
      // a clip that never started: say its words another way, each tried once: a cloud
      // clip -> eSpeak -> the device's voice (speakFirstElementInStack)
      const item = whatToSayStack[0]
      if (item && item.url && problem != "stalled while playing") {
        if (item.espeakUrl) {
          URL.revokeObjectURL(item.espeakUrl)
          item.espeakUrl = null
        }
        item.url = null
        speakFirstElementInStack()
        return
      }
    }
    audioEnded()
  }

  function audioEnded(event) {
    //console.log("*********************************. AUDIO ENDED")
    const justPlayed = whatToSayStack.shift()
    if (justPlayed?.espeakUrl)
      URL.revokeObjectURL(justPlayed.espeakUrl)
    if (whatToSayStack.length >= 1)
      speakFirstElementInStack()
    else {
      setMicrophoneState(false)
      if (RELEASE_MIC_FOR_SPEECH) {
        reopenTries = 0
        setTimeout(reopenWhenQuiet, 150)
      }
    }
  }

  function attemptAudioResume() {
    console.log("***************************** in attempt audio resume")
    audioContext?.resume().then(() => {
      console.log("********************************** attempt to resume",audioContext.state)
    });
  }

  // A line with no clip is made by eSpeak (espeakVoice.js) and played like a clip;
  // the device's voice (sayInstead) only if eSpeak can't load or is too slow the
  // first time (ESPEAK_WAIT_MS: it downloads once, about 18 MB).
  const ESPEAK_WAIT_MS = 6000
  var espeakFailureReported = false

  function speakFirstElementInStack() {
    const item = whatToSayStack[0]
    if (!item.url) {
      const token = ++clipToken
      clearClipWatchdog()
      if (!item.espeakTried && item.text) {
        item.espeakTried = true
        const late = new Promise((_, reject) => setTimeout(() => reject(new Error("eSpeak too slow")), ESPEAK_WAIT_MS))
        Promise.race([espeakWavUrl(item.text, item.lang, item.forOpponent), late])
          .then((url) => {
            if (token !== clipToken || whatToSayStack[0] !== item) {
              URL.revokeObjectURL(url)
              return
            }
            item.url = item.espeakUrl = url
            speakFirstElementInStack()             // plays it like a clip; if it won't play, the device's voice
          })
          .catch((error) => {
            if (!espeakFailureReported) {
              espeakFailureReported = true
              honeybadger?.notify(new Error("eSpeak could not speak: " + error.message), {
                context : { userAgent : navigator.userAgent } })
            }
            if (token === clipToken && whatToSayStack[0] === item)
              sayInstead(item, () => finishClip(token))
          })
        return
      }
      sayInstead(item, () => finishClip(token))
      return
    }
    const location = item.url

    // audioContext.resume().then(() => {
    //   console.log("attempt to resume",audioContext.state)
    // });

    const token = ++clipToken
    clearClipWatchdog()

    var audioPlayer = document.getElementById('myAudio');
    audioPlayer.onplaying = (event) => {
      if (token !== clipToken)
        return
      audioStartedPlaying(event)
      // started: replace the start watchdog with one for a clip that stalls mid-play
      clearClipWatchdog()
      const seconds = audioPlayer.duration
      if (isFinite(seconds) && seconds > 0)
        clipWatchdog = setTimeout(() => finishClip(token, "stalled while playing"),
                                  seconds * 1000 + CLIP_END_GRACE_MS)
    }
    audioPlayer.onended = () => finishClip(token)
    audioPlayer.onerror = (event) => {
      console.log("AUDIO ERROR", event)
      // code 1 (MEDIA_ERR_ABORTED) comes from replacing src; the watchdog covers real aborts
      if (audioPlayer.error?.code === 1)
        return
      finishClip(token, "audio error " + (audioPlayer.error?.code ?? ""))
    }
    audioPlayer.src = location;

    clipWatchdog = setTimeout(() => finishClip(token, "never started playing"), CLIP_START_TIMEOUT_MS)

    // play() returns a promise that rejects when the browser refuses to play.
    // Before, a refusal fired neither 'ended' nor 'error', so the queue stalled.
    const playPromise = audioPlayer.play()
    if (playPromise && playPromise.catch)
      playPromise.catch((err) => finishClip(token, "play() refused: " + err.name))

  /*
    var audio = new Audio(location);
    if (audio != null) {
      audio.onplaying = audioStartedPlaying
      audio.onended = audioEnded
      audio.onerror = audioError
      audio.play()
    }
    else {
      console.log("AUDIO NULL")
      setMicrophoneState(false)
    }
      */
  }

  // The pieces of a text, as get_mp3_tab.php splits it (tabs; blank pieces skipped)
  const piecesOf = (text) => text.split("\t").map((t) => t.trim()).filter((t) => t != "")

  // A line split into the pieces the server keeps clips for, so the same sentence is one
  // clip wherever it's said: "Black: queen to G seven<tab>check mate. Puzzle done." is
  // "Black", "queen to G seven", "check mate", "Puzzle done". Besides the tabs already in it
  // (spoken moves have them), it splits at a sentence end (". ", "! ", "? ") and after a
  // lead-in ("Black: "). A piece's closing "." or ":" is dropped, so "check mate." is the
  // move's own "check mate" clip; "?" and "!" stay (they change how it's said). Numbers
  // ("4.48") don't split: only a full stop followed by a space does.
  function clipPieces(text) {
    return piecesOf(String(text)
      .replace(/([.!?:])\s+(?=\S)/g, "$1\t")
      .split("\t").map((piece) => piece.trim().replace(/[.:]+$/, "")).join("\t"))
      .join("\t")
  }

  // request: { text, lang, forOpponent, answered } for the request this answers.
  // An error, or no answer at all (MP3_ANSWER_TIMEOUT_MS), says the text with the
  // device's voice; a location of "" (no clip, none made) says that piece so.
  function processMp3JsonResponse (json, request) {
    // ?espeak=all / half: as if the server had no clip for the line
    if (espeakTest && json && typeof json.locations == "string" && (espeakTest == "all" || Math.random() < 0.5))
      json = { ...json, locations : json.locations.replace(/[^\t]+/g, "") }
    //console.log(" mp3 callback",json)
    if (request) {
      if (request.answered)
        return                       // too late: already said with the device's voice
      request.answered = true
      clearTimeout(request.timer)
    }

    const bad = json == null || json.hasOwnProperty('error') || typeof json['locations'] != "string"
    if (bad)
      console.log("*********************** MP3 ERROR ***************",json)
    if (bad && !request)
      return

    const urlBase = "https://www.verbalchess.fun/"
    const directory = bad ? "" : json['dir']
    const locations = bad ? [] : json['locations'].split("\t")
    const texts = (!bad && typeof json['texts'] == "string") ? json['texts'].split("\t") :
                  request ? piecesOf(request.text) : []
    const count = bad ? texts.length : locations.length
    const wasEmpty = whatToSayStack.length == 0

    for (var i=0; i < count; i++) {
      const location = bad ? "" : locations[i]
      whatToSayStack.push({ url : location ? urlBase + directory + location : null,
                            text : texts[i] || "", lang : request?.lang || "", name : request?.name || "",
                            forOpponent : request?.forOpponent })
    }
    if (wasEmpty && whatToSayStack.length > 0)
      speakFirstElementInStack()
  }

  // ---- the device's voice for a line with no clip: on Android, inside the app, its
  // own text to speech (Android's WebView can't speak); elsewhere the browser's voices
  const MP3_ANSWER_TIMEOUT_MS = 3000
  const inAndroidApp = () => storage.getItem("url_a") == "android" && typeof(Android) != "undefined"
  var androidSpeechId = 0
  const androidSpeechWaiting = new Map()       // id -> finished()
  window.androidSpeech = (id, event) => {
    if (event == "start") {
      setMicrophoneState(true)
      return
    }
    const finished = androidSpeechWaiting.get(String(id))
    androidSpeechWaiting.delete(String(id))
    setMicrophoneState(false)
    if (finished)
      finished()
  }

  function sayInstead(item, finished) {
    let done = false
    const finish = () => { if (!done) { done = true; finished() } }
    if (!item.text) {
      finish()
      return
    }
    if (inAndroidApp()) {
      const id = String(++androidSpeechId)
      androidSpeechWaiting.set(id, finish)
      setTimeout(finish, Math.min(20000, 2500 + 150 * item.text.length))   // in case no answer comes
      Android.AndroidMessage("SPEAK", JSON.stringify({ id, text : item.text, lang : item.lang }))
      return
    }
    if (IS_APPLE_MOBILE) {
      startSpeechOnApple()
      speakWithDeviceVoice(item.text, item.lang, item.name, item.forOpponent, () => { speechFinished(); finish() })
    }
    else
      speakWithDeviceVoice(item.text, item.lang, item.name, item.forOpponent, finish)
  }

  // https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay

  // get the mp3 mode
  function getMp3(usePlayerVoice,whatToSay) {

    const connectionStore = useConnectionStore()

    var formData = {
      vendor : (usePlayerVoice) ? connectionStore.getPlayerMp3Vendor : connectionStore.getOpponentMp3Vendor ,
      voice : (usePlayerVoice) ? connectionStore.getPlayerMp3Name : connectionStore.getOpponentMp3Name ,
      language : (usePlayerVoice) ? connectionStore.getPlayerMp3Lang : connectionStore.getOpponentMp3Lang ,
      text : whatToSay
    }
    requestMp3(formData, !usePlayerVoice)
  }

  // Asks get_mp3_cached.php for the clips: only clips already made, so an answer is
  // quick; with none in MP3_ANSWER_TIMEOUT_MS the line is said by the system voice. The
  // hosted version asks through its own /redirect.php; standalone (on
  // verbalchess.github.io) asks ChessVis directly, as chessvisImport.js does.
  // A piece without a clip is said by the system voice of the same side (player or
  // opponent), as chosen in Select Voices.
  const MP3_SERVER = "https://www.chessvis.com/"
  function systemVoice(forOpponent) {
    const name = forOpponent ? connectionStore.getSystemOpponentName : connectionStore.getSystemPlayerName
    const lang = forOpponent ? connectionStore.getSystemOpponentLang : connectionStore.getSystemPlayerLang
    return { name, lang : lang || connectionStore.languageInUse }
  }
  var espeakPreloaded = false
  function requestMp3(formData, forOpponent) {
    if (!espeakPreloaded) {                        // ready before the first line with no clip
      espeakPreloaded = true
      setTimeout(preloadEspeak, 2000)
    }
    formData = { ...formData, text : clipPieces(formData.text) }
    const system = systemVoice(forOpponent)
    const request = { text : formData.text, lang : system.lang, name : system.name, forOpponent, answered : false }
    request.timer = setTimeout(() => processMp3JsonResponse({ error : "no answer" }, request), MP3_ANSWER_TIMEOUT_MS)
    if (connectionStore.getUseServer) {
      useGetData("get_mp3_cached.php", formData, (json) => processMp3JsonResponse(json, request))
      return
    }
    const fields = { vendor : formData.vendor, voice : formData.voice, language : formData.language, text : formData.text }
    fetch(MP3_SERVER + "get_mp3_cached.php", { method : "POST", body : new URLSearchParams(fields) })
      .then((response) => response.json())
      .then((json) => processMp3JsonResponse(json, request))
      .catch(() => processMp3JsonResponse({ error : "no answer" }, request))
  }

  function voiceAddMicrophoneSupport(msg) {
    //console.log("in voice add microphone")
    msg.onstart = () => { 
      //console.log('Speech started');
      setMicrophoneState(true)
    }
    msg.onend = () => {
        //console.log('Speech ended');
        setMicrophoneState(false)
    }
    msg.onerror = (event) => {
      console.error('Speech error:', event.error);
      setMicrophoneState(false)
    }
    msg.onpause = () => {
      //console.log('Speech paused');
      setMicrophoneState(false)
    }
    msg.onresume = () => {
      //console.log('Speech resumed');
      setMicrophoneState(false)
    }
  }

  const cloudVoicesOn = () => connectionStore.getSpeechSource == "cloud"

  // used by select voice to play voice without it being assigned to player or opponent
  // Touch only (Use Voice: No): nothing is said and nothing listened to
  const voiceIsOn = () => connectionStore.getUseVoice != "no" && !openedInKids

  function stringToSpeakFromSelectVoice(whatToSay,lang,name,vendor) {
    if (!voiceIsOn())
      return

    if (vendor == DEVICE_VENDOR) {       // one of this device's own voices
      speakDeviceVoice(whatToSay, lang, name, false)
      return
    }

    requestMp3({ vendor : vendor, voice : name, language : lang, text : whatToSay }, false)
  }

  // Puzzles, Openings and Visualization say nothing for now, while Henry decides
  // what should be spoken there: each screen still asks for its lines, and they're
  // dropped here, except an answer to something the player asked for (Describe,
  // Repeat), which the screen marks with asked. To bring a line back, pass asked
  // (true) where the screen says it, or take its screen out of this list.
  const QUIET_SCREENS = [SHOW_VISUALIZATION_MENU, SHOW_WHO_GUARDS_WHOM, SHOW_STATIC_BOARD, SHOW_MOVE_FOLLOWING,
        SHOW_PUZZLES, SHOW_PUZZLE_MENU, SHOW_PUZZLE_HISTORY,
        SHOW_EXPLORER, SHOW_OPENINGS_MENU, SHOW_REPERTOIRES, SHOW_REPERTOIRE_BUILD, SHOW_REPERTOIRE_DRILL,
        SHOW_REPERTOIRE_PRACTICE, SHOW_REPERTOIRE_TREE, SHOW_REPERTOIRE_EXPORT, SHOW_REPERTOIRE_IMPORT, SHOW_MY_GAMES, SHOW_MY_GAMES_ANALYSIS,
        SHOW_REPERTOIRE_CHECK, SHOW_REVIEW_GAMES, SHOW_GAME_REVIEW, SHOW_LEARN_MENU, SHOW_EXERCISES, SHOW_ENDGAMES, SHOW_LESSONS, SHOW_FIRST_STEPS, SHOW_KIDS]

  function stringToSpeak(usePlayerVoice,whatToSay,asked) {
    console.log("********** STRING",usePlayerVoice,whatToSay,asked ? "(spoken on a quiet screen)" : "",audioContext?.state)
    if (!voiceIsOn())
      return
    if (!asked && QUIET_SCREENS.includes(showState.value)) {
      console.log("********** (quiet screen, not spoken)", whatToSay)
      return
    }

    // Cloud voices (the server's recordings, the same in every browser and in the apps)
    // or the system voices (the device's own), as chosen in Select Voices (cloud unless
    // changed there). A system voice not chosen is
    // the language's first voice for the player and second for the opponent.
    if (!cloudVoicesOn()) {
      const system = systemVoice(!usePlayerVoice)
      speakDeviceVoice(whatToSay, system.lang, system.name, !usePlayerVoice)
      return
    }

    audioContext?.resume().then(() => {
      console.log("***************************attempt to resume in string to speak",audioContext.state)
    });

    getMp3(usePlayerVoice,whatToSay)
   
  }

  // iPhone and iPad: device voices and the microphone don't mix.
  // Safari's speechSynthesis interrupts an open microphone stream, and with the
  // microphone open its speech can go silent or to the earpiece
  // (https://bugs.webkit.org/show_bug.cgi?id=218815). So while a device voice
  // speaks, the microphone is released and the audio session is 'playback'
  // (the loudspeaker); when the last phrase ends it is opened again, with the
  // usual route handling (micAudioRoute.js), and fed to the same recognizer.
  //
  // Chrome, Edge and Firefox on iOS show a "Microphone access allowed" notice
  // every time the microphone opens, so there the microphone stays open and
  // is reopened after speech only if iOS actually broke it.
  const IS_APPLE_MOBILE = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
                          (navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1)
  const RELEASE_MIC_FOR_SPEECH = IS_APPLE_MOBILE && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent)
  var phrasesSpeaking = 0            // device-voice phrases started and not yet finished
  var microphoneReleased = false     // released for speech, to be reopened

  function startSpeechOnApple() {
    phrasesSpeaking++
    if (RELEASE_MIC_FOR_SPEECH)
      pauseMicrophoneForSpeech()
  }

  function pauseMicrophoneForSpeech() {
    if (microphoneReleased || mediaStream == null)
      return
    microphoneReleased = true
    if (micSourceNode)
      micSourceNode.disconnect()
    micSourceNode = null
    mediaStream.getTracks().forEach((track) => track.stop())
    mediaStream = null
    setAudioSessionType('playback')
  }

  function speechFinished() {
    phrasesSpeaking = Math.max(0, phrasesSpeaking - 1)
    if (phrasesSpeaking > 0)
      return
    // a moment's pause, in case the next phrase follows straight on
    setTimeout(() => {
      if (phrasesSpeaking == 0 && !speechSynthesis.speaking) {
        if (RELEASE_MIC_FOR_SPEECH)
          reopenMicrophoneAfterSpeech()
        else
          repairMicrophoneAfterSpeech()
      }
    }, 150)
  }

  // Microphone kept open through the speech: resume the audio if iOS paused
  // it, and reopen the microphone only if its track has ended or gone mute.
  async function repairMicrophoneAfterSpeech() {
    try {
      if (audioContext && audioContext.state != "running")
        await audioContext.resume()
      const track = mediaStream?.getAudioTracks()[0]
      if (track == null || (track.readyState == "live" && !track.muted))
        return
      console.log("microphone broken by speech, reopening", track.readyState, track.muted)
      microphoneReleased = true
      if (micSourceNode)
        micSourceNode.disconnect()
      micSourceNode = null
      mediaStream.getTracks().forEach((t) => t.stop())
      mediaStream = null
      await reopenMicrophoneAfterSpeech()
    } catch (error) {
      console.error("repair microphone after speech", error)
    }
  }

  // Opening the microphone can fail while iOS is switching Bluetooth headphones
  // between music (A2DP) and call (hands-free) mode. Before, a failure waited for the
  // next system-voice phrase to try again, which never came with the cloud voices, so
  // the microphone stayed closed until the app was restarted. Now it tries again
  // itself, a little later each time (REOPEN_RETRY_MS), as long as nothing is speaking.
  const REOPEN_RETRY_MS = [500, 1000, 2000, 4000, 8000]
  var reopenTries = 0
  var reopenTimer = null

  async function reopenMicrophoneAfterSpeech() {
    if (!microphoneReleased)
      return
    clearTimeout(reopenTimer)
    reopenTimer = null
    microphoneReleased = false
    try {
      mediaStream = await openMicrophone()
      await audioContext?.resume()
      if (audioContext && recognizerNode) {
        micSourceNode = audioContext.createMediaStreamSource(mediaStream)
        micSourceNode.connect(recognizerNode)
      }
      else
        await restartVosk()          // no recognizer to reconnect to yet
      reopenTries = 0
    } catch (error) {
      console.error("reopen microphone after speech", error)
      microphoneReleased = true
      if (reopenTries < REOPEN_RETRY_MS.length) {
        honeybadger?.notify(new Error("Microphone did not reopen after speech: " + error.name), {
          context: { try : reopenTries + 1, userAgent : navigator.userAgent }
        })
        reopenTimer = setTimeout(reopenWhenQuiet, REOPEN_RETRY_MS[reopenTries++])
      }
    }
  }

  // reopens a released microphone, unless a system-voice phrase is still speaking
  // (its end reopens it); also after cloud clips, which never release it themselves
  function reopenWhenQuiet() {
    if (microphoneReleased && phrasesSpeaking == 0 && !speechSynthesis.speaking)
      reopenMicrophoneAfterSpeech()
  }

  // Every phrase in a device voice goes through here (moves, the welcome, the
  // Select Voices sample), so on iPhone and iPad the microphone is always
  // released for it and reopened afterwards.
  function speakDeviceVoice(text, lang, name, forOpponent) {
    if (IS_APPLE_MOBILE && !inNativeApp()) {      // (in the iOS app, the app speaks and handles the microphone)
      startSpeechOnApple()
      speakWithDeviceVoice(text, lang, name, forOpponent, speechFinished)
    }
    else
      speakWithDeviceVoice(text, lang, name, forOpponent)
  }

  // **** END Computer Speaking Routines

  // The start screen asks for this twice when the model is ready and the player also taps
  // to start: the second time used to post channel.port2 again, which was already handed
  // to the first recognizer ("DataCloneError: Port at index 0 is already neutered"). Now
  // only the first starts the audio; a later one waits for it, then reports it done.
  var audioStart = null

  async function initAudioContext(firstCall) {
      if (audioStart) {
        await audioStart
        await audioContext?.resume().catch(() => {})
        startASRStatus.value = "audioDone"
        startASRStatusTrigger.value++
        return
      }
      audioStart = startRecognizerAudio(firstCall)
      try {
        await audioStart
      } catch (error) {
        audioStart = null                        // let a later tap try again
        throw error
      }
  }

  async function startRecognizerAudio(firstCall) {
      console.log("****************************** init audio context",firstCall,audioContext.state)

      // The page was hidden and shown again before this ran (a tab switch during the
      // start screen, Dec 26): the recognizer may be gone and the microphone closed.
      // "Cannot read properties of null (reading 'id')" came from here.
      if (recognizer == null) {
        recognizer = new voskModel.KaldiRecognizer(recognizerSampleRate(), JSON.stringify(["",'[unk]']))
        recognizer.setWords(true)
        recognizer.on("result", handleResult)
      }
      if (!mediaStream || !mediaStream.active)
        mediaStream = await openMicrophone()

      await audioContext.audioWorklet.addModule(RECOGNIZER_PROCESSOR)

      console.log("after add module")
      const recognizerProcessor = new AudioWorkletNode(
        audioContext, 
        'recognizer-processor', 
        { channelCount: 1, numberOfInputs: 1, numberOfOutputs: 1 });

      console.log("after new audioworkletnode")

      channel = new MessageChannel()             // a fresh pair: a port can be sent only once
      voskModel.registerPort(channel.port1)
      recognizerProcessor.port.postMessage(
       {action: 'init', recognizerId: recognizer.id, handsFree: micIsHandsFree()}, [ channel.port2 ])

      console.log("after postmessage")

      recognizerProcessor.connect(audioContext.destination);
      recognizerNode = recognizerProcessor

      console.log("after connect")

      const source = audioContext.createMediaStreamSource(mediaStream);
      source.connect(recognizerProcessor);
      micSourceNode = source

      console.log("AudioContext Sample Rate:", audioContext.sampleRate, "hands-free level:", micIsHandsFree());

      startASRStatus.value = "audioDone"
      startASRStatusTrigger.value++
      recognizerAudioStarted = true

      console.log("Audio Done")

      // started while the page was hidden: stop as a hidden page does, so the microphone
      // isn't left on in a tab nobody is looking at; it restarts when the page is shown
      if (document.visibilityState === 'hidden' && !nativeListening) {
        stoppedWhileHidden = true
        stopVosk()
      }
  }

  // taken from the chessvis code for voice within the learn with coach

  const getAudioPermissions = async () => {

    // microphone constraints now live in MIC_CONSTRAINTS in micAudioRoute.js

    if (navigator == null) {
      //alert("No Navigator")
      alert(translatePhrase('Your browser does not support getUserMedia API'));
      initVosk()
      return
    }
    if (navigator.mediaDevices == null) {
      //alert("No mediaDevices")
      alert(translatePhrase('Your browser does not support getUserMedia API'));
      initVosk()
      return
    }
    if (!navigator.mediaDevices.getUserMedia) {
      alert(translatePhrase('Your browser does not support getUserMedia API'));
      initVosk()
      return;
    }

    try {
      // see micAudioRoute.js: keeps iPhone playback on the loudspeaker, not the earpiece
      mediaStream = await openMicrophone();
    } catch(error) {
        alert(translatePhrase('Your browser has blocked Verbal Chess from using the microphone'));
        initVosk()
        return
    }

    console.log("END OF getAudioPermissions")
    initVosk()
  }

  async function initVosk() {
      
    var modelName = ""

    console.log("******************************* in init VOSK")

    channel = new MessageChannel();

    startASRStatus.value = "downloading"
    startASRStatusTrigger.value++

    // The speech models (speechModels.mjs) load from the site the app itself came from
    // (verbalchess.fun for the live app; npm run get-models puts them in public/).
    modelName = "/" + (speechModel(languageInUse) || speechModel("en")).model + ".zip"

    console.log("create model",modelName)
    
    voskModel = await Vosk.createModel(modelName);

    voskModel.registerPort(channel.port1);

    recognizer = new voskModel.KaldiRecognizer(recognizerSampleRate(),JSON.stringify(["",'[unk]']));

    //recognizer = new model.KaldiRecognizer(sampleRate,JSON.stringify(["cat dog rabbit",'[unk]']));
    //recognizer.setGrammar(JSON.stringify(["apple pear peach",'[unk]']),sampleRate)

    // if in development, feed complete list in at beginning
    if (import.meta.env.MODE !== 'production') {
      const completeWordList = getCompleteWordlist()
      newWordList(completeWordList)
    }
    
    recognizer.setWords(true);

    recognizer.on("result", (message) => {
        handleResult(message)
    });
    // recognizer.on("partialresult", (message) => {
    //     const partial = message.result.partial;
    //      console.log("*** PARTIAL ",partial)
    // });
    
    startASRStatus.value = "downloaded"
    startASRStatusTrigger.value++

    console.log("**** READY !")
    
    try {

      console.log("before getTracks media devices")
      const audioTracks = mediaStream.getTracks().find(track => track.kind === 'audio')

      console.log("audio tracks",audioTracks)
      const audioTrack = mediaStream.getAudioTracks()[0];
      console.log("audio track zero ",audioTrack)
      const trackSettings = audioTrack.getSettings();
      console.log("track settings",trackSettings)
      const sampleRate = trackSettings.sampleRate;
      console.log("Audio Sample Rate:", sampleRate);

      // You can also use the AudioContext's sampleRate if you're processing the audio
      // const audioContext = new AudioContext();
      // const source = audioContext.createMediaStreamSource(stream);
      // console.log("AudioContext Sample Rate:", audioContext.sampleRate);
    
      // trying the simpler approach above.
      // mediaStream = await navigator.mediaDevices.getUserMedia({
      //     video: false,
      //     audio: {
      //         echoCancellation: true,
      //         noiseSuppression: true,
      //         channelCount: 1,
      //         sampleRate
      //     },
      // });
    }
    catch (e) {
      console.log("ERROR ",e)
    }

    if (mediaStream != null) {
      startASRStatus.value = "mic"
      startASRStatusTrigger.value++
      const timeoutId = setTimeout(sendReady, 200);
    }
    else {
      startASRStatus.value = "no_mic"
      startASRStatusTrigger.value++
      console.log("no media stream")
    }

    //showState.value = SHOW_MAIN
    isInitialized = true  // ← set at the very end

  }

  function createAudioContext() {
    console.log("in create audio context")
    audioContext = new AudioContext();
    audioContext.onerror = function(event) {
      console.error("*************** AudioContext error:", event);    
      alert(translatePhrase("Audio Context error. If you're using the 'Chrome' browser on Android, please try another browser. 'Verbal Chess' won't respond to voice commands but you can still tap and click"))
      startASRStatus.value = "audioDone"
      startASRStatusTrigger.value++
      // Implement error handling or recovery logic here
    };
    console.log("audio context",audioContext)
    audioContext.onstatechange = audioContextStateChanged
  }

  // iPhone: another sound taking over (the device's voice, a call, Siri, an app switch)
  // interrupts the page's audio: the microphone stops (its symbol goes) and a clip fades
  // out, until the page gets a tap ("interrupted" or "suspended"; tapping the player on
  // the lock screen did it). Started again here as soon as possible: when the page is
  // back in sight, and at the next tap anywhere.
  var interruptionReported = false
  function audioContextStateChanged() {
    const state = audioContext?.state
    console.log("AudioContext state:", state)
    if (state == "running" || state == "closed")
      return
    // (in the background, browsers suspend a page's audio as a matter of course: that's
    // resumed when the page comes back, and isn't worth a report)
    if (!interruptionReported && connectionStore.getAudioCanBeHeard && document.visibilityState == "visible") {
      interruptionReported = true
      honeybadger?.notify(new Error("Microphone audio interrupted: " + state), {
        context : { userAgent : navigator.userAgent, visibility : document.visibilityState } })
    }
    resumeAudioContextSoon()
  }
  function resumeAudioContextSoon() {
    const resume = () => {
      if (!audioContext || audioContext.state == "running" || audioContext.state == "closed")
        return
      audioContext.resume().catch(() => {})
      const player = document.getElementById("myAudio")
      if (player && player.src && player.paused && !player.ended && whatToSayStack.length > 0)
        player.play().catch(() => {})            // the clip that faded out
    }
    resume()                                     // without a tap this may not be allowed
    document.addEventListener("pointerdown", resume, { once : true, capture : true })
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState == "visible")
        resume()
    }, { once : true })
  }

  function startAudioContext() {
    console.log("Start Audio Context")
    initAudioContext(true)
  }

  function newWordList(wordList) {

    // save the word list if need to restart
    currentWordlist.value = wordList
    console.log("***************************  new word list",wordList)
    const translatedWordlist = translateEnglishWords(wordList,true)
    console.log("***************************  translated new word list",translatedWordlist)
    if (nativeListening)
      nativeListen(translatedWordlist)          // the Android app's recognizer (nativeBridge.js)
    else if (recognizer != null)
      recognizer.setGrammar(JSON.stringify([translatedWordlist,'[unk]']),recognizerSampleRate())
    console.log("***************************  set Grammar")
  }

  function setMicrophoneIsMuted(isMuted) {
    console.log("************** set microphone status",isMuted)
    microphoneIsMuted = isMuted
  }

  // from Claude to stop/restart vosk

  async function resetAudioContext() {
    try {
      console.log("******************************* reset audio context", audioContext.state)

      // Always get a fresh stream — the old one may have been killed by the OS
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop())
      }
      // see micAudioRoute.js: { audio: true } alone moved iPhone playback to the earpiece
      mediaStream = await openMicrophone()

      if (!mediaStream || !(mediaStream instanceof MediaStream) || !mediaStream.active) {
        console.warn('resetAudioContext: invalid stream, aborting')
        return
      }

      await audioContext.audioWorklet.addModule(RECOGNIZER_PROCESSOR)
      console.log("after add module")

      const recognizerProcessor = new AudioWorkletNode(
        audioContext,
        'recognizer-processor',
        { channelCount: 1, numberOfInputs: 1, numberOfOutputs: 1 })

      console.log("after new audioworkletnode")

      channel = new MessageChannel()
      voskModel.registerPort(channel.port1)

      recognizerProcessor.port.postMessage(
        { action: 'init', recognizerId: recognizer.id, handsFree: micIsHandsFree() }, [channel.port2]
      )

      console.log("after postmessage")

      recognizerProcessor.connect(audioContext.destination)
      console.log("after connect")

      if (micSourceNode)
        micSourceNode.disconnect()
      if (recognizerNode)
        recognizerNode.disconnect()
      recognizerNode = recognizerProcessor
      const source = audioContext.createMediaStreamSource(mediaStream)
      source.connect(recognizerProcessor)
      micSourceNode = source

      console.log("AudioContext Sample Rate:", audioContext.sampleRate, "hands-free level:", micIsHandsFree())

      startASRStatus.value = "audioDone"
      startASRStatusTrigger.value++
      console.log("Audio Done")

    } catch (err) {
      console.warn('resetAudioContext failed:', err)
      startASRStatus.value = "audioError"
      startASRStatusTrigger.value++
    }
  }

  function handleResult(message) {
        const result = message.result;
        console.log(JSON.stringify(result, null, 2));
        const textNative = result['text']
        if (textNative == "")
          return
        console.log("TEXT NATIVE",textNative)

        // code to dump the heard speech just above the toolbar
        // const element = document.getElementById("speech_text")
        // if (element != null)
        //   element.textContent = textNative

        const text = translateForeignWords(textNative)
        console.log("*** RESULT ",text,showState.value)

        if (microphoneIsMuted) {
          if (text == "command listen") {
              wordsSaid.value = (showState.value == SHOW_RECOGNIZER_DEMO) ? 
                          text + "," + textNative : text
              wordsSaidTrigger.value++
          }
        }   
        else
          if (text != "" && text != "[unk]") {
                  //console.log("**********************.  result",text)
                  wordsSaid.value = (showState.value == SHOW_RECOGNIZER_DEMO) ? 
                          text + "," + textNative : text
                  wordsSaidTrigger.value++
                  //console.log("text sent back",wordsSaid.value)
          }
    }

  // development only (vite dev server): hand the screen words as if the recognizer
  // had heard them, for testing voice commands without a microphone:
  // window.verbalHeard("command scroll down")
  if (import.meta.env.DEV)
    window.verbalHeard = (text) => { wordsSaid.value = text; wordsSaidTrigger.value++ }

  async function restartVosk() {
    console.log("********************************** Restarting VOSK")
    //speak('restarting')
    
    // Get new mic stream
    try {
      // see micAudioRoute.js. This used to request { audio: true } without echo
      // cancellation, which moved iPhone playback to the earpiece after a restart.
      console.log('--- requesting getUserMedia')
      mediaStream = await openMicrophone()
      console.log('--- got stream:', mediaStream)
      console.log('--- tracks:', mediaStream.getTracks())
      console.log('--- audio tracks:', mediaStream.getAudioTracks())
      console.log('--- track state:', mediaStream.getAudioTracks()[0]?.readyState)
    } catch(e) {
      console.error('--- getUserMedia failed:', e.name, e.message)
    }

    console.log('AudioContext state before resume:', audioContext?.state)
    await audioContext?.resume()
    console.log('AudioContext state after resume:', audioContext?.state)

    // Recreate recognizer from existing model (fast - no download)
    recognizer = new voskModel.KaldiRecognizer(recognizerSampleRate(), JSON.stringify(["",'[unk]']))
    recognizer.setWords(true)
    
    // Rewire the result handler
    recognizer.on("result", handleResult)  // extract your result handler
    
    // Reconnect audio graph with new mediaStream ← the missing piece
    await resetAudioContext()

    // Restore current wordlist
    newWordList(currentWordlist.value)
    
    //speak('ready')
    console.log("ready")
  }

  function stopVosk() {
    // Stop mic tracks - releases microphone
    mediaStream?.getTracks().forEach(track => track.stop())
    mediaStream = null
    
    // Suspend audio context - pauses processing
    audioContext?.suspend()
    
    // Free recognizer - but keep model
    //recognizer?.free()
    recognizer = null
  }

  window.onerror = function(message, source, lineno, colno, error) {
    // Handle the error here
    // Returning true prevents the default browser error message (in older browsers)
    //console.log("got window ONERROR", message)

    return false; 
  };

  // window.addEventListener('error', e => {

  //   // Get the error properties from the error event object
  //   const { message, filename, lineno, colno, error } = e; 
  //   console.log("got window error", message)
  // });

  // the account screens need the server
  // the main menu shows the tour the first time (MainMenuView checkForForceTour), so it
  // opens first then. (Not after a new version any more: the "what's new" tour is off,
  // and the version it would have recorded is never saved, so the app would always open
  // on the main menu.)
  function mainMenuTourDue() {
    return connectionStore.getSeenTour != "y"
  }

  const SERVER_ONLY_SCREENS = [ "/login", "/logoff", "/register", "/delete_account" ]
  // Puzzles, Visualization, Openings and Learn With Coach are only in Standalone
  // (the server version links to it)
  const STANDALONE_ONLY_SCREENS = [ "/puzzlemenu", "/puzzlehistory", "/puzzles/puzzles", "/puzzles/timed",
        "/puzzles/visualized", "/puzzles/blindfold", "/visualizationmenu", "/whoguardswhom", "/staticboard",
        "/movefollowing", "/movefollowing/beginning", "/movefollowing/random", "/movefollowing/specific",
        "/openingsmenu", "/explorer", "/repertoires", "/repertoirebuild", "/repertoiretree", "/repertoiredrill",
        "/repertoirepractice", "/repertoireexport", "/mygames", "/mygamesanalysis", "/repertoirecheck", "/reviewgames", "/learnwithcoach", "/learnmenu", "/firststepsmenu", "/piecesmenu", "/booksmenu", "/firststeps_setup", "/firststeps_notation", "/firststeps_ends", "/firststeps_firstgame", "/firststeps_squares", "/firststeps_rook", "/firststeps_bishop", "/firststeps_queen", "/firststeps_king", "/firststeps_pawn", "/firststeps_values", "/firststeps_game", "/firststeps_knight", "/exercises", "/freepieces", "/endgames", ...BOOKS.map((b) => b.where) ]

  const mainScreen = () => kidsLookNow() == "screen" ? SHOW_KIDS : SHOW_MAIN
  function whereNext(destination) {
    //console.log("******* Destination ",destination)
    if (!connectionStore.getUseServer && SERVER_ONLY_SCREENS.includes(destination))
      destination = "/"         // standalone has no accounts: the main menu
    if (connectionStore.getUseServer && STANDALONE_ONLY_SCREENS.includes(destination))
      destination = "/"
    rememberScreen(destination)
    noteScreen(destination)              // for the day's usage ping (usagePing.js)
    const book = bookAt(destination)
    if (book) {                          // one of the interactive books (lessons/books.js)
      lessonsBook.value = book.id
      showState.value = SHOW_LESSONS
    }
    else switch (destination) {
      case "initAudio" :
        startAudioContext();
        break
      case "/main_from_login" :
        mainScreenMessage.value = "login"
        showState.value = mainScreen()
        break
      case "/main_from_register" :
        mainScreenMessage.value = "register"
        showState.value = mainScreen()
        break
      case "/" :
        mainScreenMessage.value = ""
        showState.value = mainScreen()
        break
      case "/main_or_urlaction" :
        // ASR is up, was there an action on the URL?  (This is used first time through)
        console.log("*** ASR is done ****")
        mainScreenMessage.value = ""
        // Verbal Chess, someone who used the old apps or Classic: their data has moved (until OK;
        // ChessVis shows its own notice over any screen). Not on the way back from a sign-in.
        if (!IS_CHESSVIS && movedNoticeDue() && ![LICHESS_RETURN_ACTION, DROPBOX_RETURN_ACTION,
                "lichess_connected", "dropbox_connected"].includes(urlAction)) {
          whereNext("/datamoved")
          return
        }
        if (urlAction == null) {
          // voice off: back to the screen it was left on (the main menu when its tour is due)
          // (EyeGaze Chess: always its menu, never a screen left earlier that doesn't work by eye)
          const resume = voiceIsOn() || mainMenuTourDue() || openedInKids || lookAsked || isEyeGaze() ? "/" : screenToResume()
          if (resume != "/") {
            whereNext(resume)
            return
          }
          showState.value = mainScreen()
          break
        }
        switch (urlAction) {
          // back from the Lichess sign-in page (see composables/lichessLogin.js)
          case "lichess_connected" :
            showState.value = SHOW_LICHESS_CONNECT
            break

          // ?play=<lichess user>: the challenge screen, or Lichess Connect first
          case LICHESS_INVITE_ACTION :
            whereNext(lichessInviteDestination())
            break

          // back from Dropbox (see composables/dropboxSync.js): the data page finishes connecting
          case "dropbox_connected" :
            showState.value = SHOW_DATA_MENU
            break

          // need to keep these for the native versions to reset password and verify email
          case "emailverified" :
            showState.value = SHOW_EMAIL_VERIFIED
            break
          case "passwordreset" :
            showState.value = SHOW_PASSWORD_RESET
            break

          default :     // landing, play, android or ios is okay to go to main
            showState.value = mainScreen()
            break
        }
        break
      case "/enginemenu" :
        showState.value = SHOW_ENGINE_MENU
        break
      case "/visualizationmenu" :
        showState.value = SHOW_VISUALIZATION_MENU
        break
      case "/whoguardswhom" :
        showState.value = SHOW_WHO_GUARDS_WHOM
        break
      case "/staticboard" :
        showState.value = SHOW_STATIC_BOARD
        break
      case "/movefollowing" :
      case "/movefollowing/beginning" :
      case "/movefollowing/random" :
      case "/movefollowing/specific" :
        moveFollowingSource.value = destination.split("/")[2] || "beginning"
        showState.value = SHOW_MOVE_FOLLOWING
        break
      case "/puzzlemenu" :
        showState.value = SHOW_PUZZLE_MENU
        break
      case "/puzzlehistory" :
        showState.value = SHOW_PUZZLE_HISTORY
        break
      case "/whatsnew" :
        showState.value = SHOW_WHATS_NEW
        break
      case "/puzzles/puzzles" :
      case "/puzzles/timed" :
      case "/puzzles/visualized" :
      case "/puzzles/blindfold" :
        puzzleExercise.value = destination.split("/")[2]
        showState.value = SHOW_PUZZLES
        break
      case "/verbalplay" :
        showState.value = SHOW_VERBAL_PLAY
        break
      case "/friendplay" :
        showState.value = SHOW_FRIEND_PLAY
        break
      case "/gamehistory" :
        showState.value = SHOW_GAME_HISTORY
        break
      case "/gamereview" :
        showState.value = SHOW_GAME_REVIEW
        break
      case "/accountmenu" :
      case "/kidsversion" :                   // (Preferences, at Kids' Version)
        accountMenuAtKids.value = destination == "/kidsversion"
        showState.value = SHOW_ACCOUNT_MENU
        break
      case "/boardpreferences" :
        showState.value = SHOW_BOARD_PREFERENCES
        break
      case "/voicesmenu" :
        showState.value = SHOW_VOICES_MENU
        break
      case "/datamenu" :
        showState.value = SHOW_DATA_MENU
        break
      case "/stayintouch" :
        showState.value = SHOW_STAY_IN_TOUCH
        break
      case "/datamoved" :
        showState.value = SHOW_DATA_MOVED
        break
      case "/profiles" :
        showState.value = SHOW_PROFILES
        break
      case "/repertoirecheck" :
        showState.value = SHOW_REPERTOIRE_CHECK
        break
      case "/reviewgames" :
        showState.value = SHOW_REVIEW_GAMES
        break
      case "/explorer" :
        showState.value = SHOW_EXPLORER
        break
      case "/openingsmenu" :
        showState.value = SHOW_OPENINGS_MENU
        break
      case "/repertoires" :
        showState.value = SHOW_REPERTOIRES
        break
      case "/repertoirebuild" :
        showState.value = SHOW_REPERTOIRE_BUILD
        break
      case "/repertoiredrill" :
        showState.value = SHOW_REPERTOIRE_DRILL
        break
      case "/repertoirepractice" :
        showState.value = SHOW_REPERTOIRE_PRACTICE
        break
      case "/repertoiretree" :
        showState.value = SHOW_REPERTOIRE_TREE
        break
      case "/repertoireexport" :
        showState.value = SHOW_REPERTOIRE_EXPORT
        break
      case "/repertoireimport" :
        showState.value = SHOW_REPERTOIRE_IMPORT
        break
      case "/mygames" :
        showState.value = SHOW_MY_GAMES
        break
      case "/mygamesanalysis" :
        showState.value = SHOW_MY_GAMES_ANALYSIS
        break
      case "/learnwithcoach" :
        showState.value = SHOW_LEARN_WITH_COACH
        break
      case "/firststeps_squares" :
      case "/firststeps_setup" :
      case "/firststeps_notation" :
      case "/firststeps_ends" :
      case "/firststeps_firstgame" :
      case "/firststeps_rook" :
      case "/firststeps_bishop" :
      case "/firststeps_queen" :
      case "/firststeps_king" :
      case "/firststeps_pawn" :
      case "/firststeps_values" :
      case "/firststeps_game" :
      case "/firststeps_knight" :
        firstStep.value = destination.split("_")[1]
        showState.value = SHOW_FIRST_STEPS
        break
      case "/learnmenu" :
      case "/firststepsmenu" :
      case "/piecesmenu" :
      case "/booksmenu" :
        learnMenu.value = { "/firststepsmenu" : "firststeps", "/piecesmenu" : "pieces", "/booksmenu" : "books" }[destination] || "learn"
        showState.value = SHOW_LEARN_MENU
        break
      case "/exercises" :
      case "/freepieces" :                    // (Free Pieces, straight from Your First Game)
        exerciseStart.value = destination == "/freepieces" ? "free" : ""
        showState.value = SHOW_EXERCISES
        break
      case "/endgames" :
        showState.value = SHOW_ENDGAMES
        break
      case "/selectlanguage" :
        showState.value = SHOW_SELECT_LANGUAGE
        break
      case "/recognizerdemo" :
        showState.value = SHOW_RECOGNIZER_DEMO
        break
      case "/login" :
        showState.value = SHOW_LOG_ON
        break
      case "/logoff" :
        showState.value = SHOW_LOG_OFF
        break
      case "/register" :
        showState.value = SHOW_REGISTER
        break
      case "/selectvoices" :
        showState.value = SHOW_SELECT_VOICES
        break
      case "/delete_account" :
        showState.value = SHOW_DELETE_ACCOUNT
        break
      case "/email_verify" :
        showState.value = SHOW_EMAIL_VERIFY
        break

      case "/restartasr" :

        //location.href = currentUrl
        
        // if from Android then need to have it request the load again 
        const url_a = storage.getItem("url_a")
        const isAndroid = url_a != null && url_a == "android" && typeof(Android) != "undefined"
        if (inNativeApp())
            nativeReload()
        else if (isAndroid)
            Android.AndroidMessage("RELOAD","")
        else
          location.reload();
        break
      case "/lichessmenu" :
        showState.value = SHOW_LICHESS_MENU
        break
      case "/lichessconnect" :
        showState.value = SHOW_LICHESS_CONNECT
        break
      case "/lichesschallenge" :
        showState.value = SHOW_LICHESS_CHALLENGE
        break
      case "/lichessarena" :
        showState.value = SHOW_LICHESS_ARENA
        break
      case "/lichessfriends" :
        showState.value = SHOW_LICHESS_FRIENDS
        break
      case "/lichessopen" :
        showState.value = SHOW_LICHESS_OPEN_GAMES
        break
      case "/lichessplay" :
        showState.value = SHOW_LICHESS_PLAY
        break

      case "/landingpage" :
        //console.log("show landing page")
        showState.value = SHOW_NEW_LANDING_PAGE_FROM_MAIN
        break
      case "/eyegazelanding" :           // EyeGaze Overview on its main menu
        showState.value = SHOW_EYEGAZE_LANDING_FROM_MAIN
        break
      default :
        console.log("******************** unknown route -> ",destination)
        break
    }
    showTrigger.value++
  }
  
  // A new version of the app switches in by itself (appUpdate.js). These are the screens where
  // that reload would lose something: a game, a lesson, a repertoire being built, or a
  // code being fetched from the email. There it waits for the main menu.
  const BUSY_SCREENS = [ SHOW_VERBAL_PLAY, SHOW_FRIEND_PLAY, SHOW_KIDS,
        SHOW_LICHESS_CHALLENGE, SHOW_LICHESS_ARENA, SHOW_LICHESS_OPEN_GAMES, SHOW_LICHESS_PLAY, SHOW_LICHESS_CONNECT,
        SHOW_PUZZLES, SHOW_MOVE_FOLLOWING, SHOW_EXERCISES, SHOW_ENDGAMES, SHOW_LESSONS, SHOW_FIRST_STEPS,
        SHOW_REPERTOIRE_BUILD, SHOW_REPERTOIRE_DRILL, SHOW_REPERTOIRE_PRACTICE, SHOW_REPERTOIRE_IMPORT,
        SHOW_REPERTOIRE_CHECK, SHOW_REVIEW_GAMES, SHOW_MY_GAMES_ANALYSIS, SHOW_LEARN_WITH_COACH,
        SHOW_DATA_MENU, SHOW_LOG_ON, SHOW_REGISTER, SHOW_PASSWORD_RESET, SHOW_EMAIL_VERIFY,
        SHOW_NATIVE_LANGUAGE, SHOW_SELECT_LANGUAGE ]      // (a language may be downloading)
  // In a browser that has been tapped, a reload with voice on needs another tap before
  // it can speak, which someone playing hands-free can't see coming: not on the menu then.
  const reloadKeepsVoice = () => !voiceIsOn() || inNativeApp() || !(navigator.userActivation?.hasBeenActive ?? true)
  describeScreen({
    onMenu : () => showState.value == SHOW_MAIN && !autoPullRunning() && reloadKeepsVoice()
                     && document.getElementById("explain-tour") == null,      // (not over the help pages)
    busy : () => BUSY_SCREENS.includes(showState.value) || autoPullRunning(),
  })
  watch([ showState, showTrigger ], () => screenChanged())

  watch(() => windowSizeStore.getWindowSize, () => {
    //console.log('*********** window size changes detected')
    windowSizeRef.value = { width : windowSizeStore.getWindowSize['width'],
                      height : windowSizeStore.getWindowSize['height'] }
    //console.log("new window size",windowSizeRef.value)
  })
  
  function debounce(callback, interval=500) {
    let debounceTimeoutId;

    return function(...args) {
      clearTimeout(debounceTimeoutId);
      debounceTimeoutId = setTimeout(() => callback.apply(this, args), interval);
    };
  }

   function windowSizeChange() {
     //console.log("**** height changed in app ",window.innerHeight,window.innerWidth)
     windowSizeStore.updateStoredWindowSize(window.innerWidth,window.innerHeight)
  }

  function determineDeviceType() {
    // https://capacitorjs.com/docs/core-apis/web#isnativeplatform
    const platformList = getPlatforms()
    const platformListString = platformList.join(",")
    
    //alert("Platforms " + platformListString)

    // don't let mobile devices resize but let them change orientation
    canChangeSize = !platformListString.includes("mobile")

    if (platformListString.includes("ios"))
      connectionStore.setDeviceType("ios")
    else
    if (platformListString.includes("android"))
      connectionStore.setDeviceType("android")
    else
      connectionStore.setDeviceType("web")
  }

  let lastLandscape = window.innerWidth > window.innerHeight
  const onOrientationChange = () => {
    lastLandscape = window.innerWidth > window.innerHeight
    const deviceType = connectionStore.getDeviceType
    //console.log("**** on orientation change",deviceType)
    if (!canChangeSize) {
      processWindowSizeChange()
      // once more when the turn has settled: iOS updates the safe areas (the notch's
      // side after a turn) a moment after the event, and the first pass can miss it
      setTimeout(() => windowSizeChange(), 800)
    }

    //console.log("**** height changed in app ",window.innerHeight,window.innerWidth)
    //windowSizeStore.updateStoredWindowSize(window.innerWidth,window.innerHeight)
  }

  const onResizeChange = () => {
    //windowWidth.value = window.innerWidth
    //windowHeight.value = window.innerHeight
    //console.log("**** height changed in app ",window.innerHeight,window.innerWidth)

    /*
    var windowSizeObject = {
      w: window.outerWidth,
      h: window.outerHeight,
      iw: window.innerWidth,
      ih: window.innerHeight
    };
    //console.log("window size", windowSizeObject)
    */
   
     if (canChangeSize)
      processWindowSizeChange()
    // a phone or tablet: a resize is either the keyboard (ignored, as before) or a turn,
    // which some web views (the ChessVis app's) report without an orientationchange
    else if ((window.innerWidth > window.innerHeight) != lastLandscape)
      onOrientationChange()
    //windowSizeStore.updateStoredWindowSize(window.innerWidth,window.innerHeight)
  }

  const onVisualViewportChange = () => {
    //console.log("**** visual viewport change")
    //console.log("**** height changed in app ",window.innerHeight,window.innerWidth)
    if (canChangeSize)
      processVisualPortSizeChange()
    //windowSizeStore.updateStoredWindowSize(window.innerWidth,window.innerHeight)
  }

  // var hasPlayed = false;
  // function handleFirstPlay(event) {
  //   if (!hasPlayed) {
  //     console.log("@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ FIRST PLAY @@@@@@@@@@@@@@@@@@")
  //     hasPlayed = true;

  //     // Remove listener so this only gets called once.
  //     const aud = event.target;
  //     aud.removeEventListener("play", handleFirstPlay);

  //     // Start whatever you need to do after first playback has started
  //   }
  // }

  //https://web.dev/blog/screen-wake-lock-supported-in-all-browsers

  // The wake lock sentinel.
  let wakeLock = null;

  // Function that attempts to request a screen wake lock.
  const requestWakeLock = async () => {
    try {
      wakeLock = await navigator.wakeLock.request();
      wakeLock.addEventListener('release', () => {
        console.log('Screen Wake Lock released:', wakeLock.released);
      });
      console.log('Screen Wake Lock released:', wakeLock.released);
    } catch (err) {
      console.error(`${err.name}, ${err.message}`);
    }
  };

  // The store apps that switch models: which language to listen in, before the program
  // starts. NativeLanguageView asks the player if its model isn't on the phone. (With
  // voice off nothing listens, so any language will do.)
  var nativeLanguageSettled = () => {}
  async function settleNativeLanguage() {
    if (languageInUse == "en") {
      requestNativeLanguage("en")         // built in; the app keeps LISTEN until it's loaded
      return
    }
    const language = await new Promise((resolve) => {
      nativeLanguageSettled = resolve
      showState.value = SHOW_NATIVE_LANGUAGE
    })
    if (language != languageInUse) {
      languageInUse = language
      connectionStore.languageInUse = language
      setTranslationLanguage(language)
      verifyMp3NameLanguage(language)
    }
  }

  onMounted(async () => {
    listenForAppReturns()             // the ChessVis apps: back from Lichess's sign-in (lichessLogin.js)

    // the first time: the data already on this device goes into the change log;
    // then sync with Dropbox, if this device is connected
    startUserData().then(() => {
      startAutoSync()
      autoPullOldChessvis()           // an old user's data (ChessVis, the Verbal apps, verbalchess.fun), once
    })

    sendWaitingReport()               // how the old data's import went, if that didn't get through

    // the day's usage ping
    const usagePing = () => pingIfNewDay({ language : connectionStore.getLanguageInUse,
                                           voiceOn : connectionStore.getUseVoice != "no",
                                           standalone : !connectionStore.getUseServer })
    usagePing()
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') usagePing() })

    document.addEventListener('visibilitychange', async () => {
      if (nativeListening) {                     // the Android app's recognizer
        if (document.visibilityState === 'hidden')
          nativeStopListening()
        else
          nativeResumeListening()
        return
      }
      if (!isInitialized) 
        return  // ← skip if first init hasn't completed yet
      // Also until the recognizer's audio is connected, which waits for the player's tap
      // on the start screen. Stopping Vosk before that took the recognizer away, and the
      // restart then raced with the tap: an error, or the audio connected twice.
      if (!recognizerAudioStarted)
        return

      if (document.visibilityState === 'hidden') {
        console.log('--- HIDDEN: stopping VOSK')
        stoppedWhileHidden = true
        stopVosk()
      } else if (stoppedWhileHidden) {           // (only what was stopped is restarted)
        stoppedWhileHidden = false
        console.log('--- VISIBLE: restarting VOSK')
        await restartVosk()
      }
    })

    // Request a screen wake lock…
    requestWakeLock(); 

    // const audio = document.getElementById("myAudio");
    // audio.addEventListener("play", handleFirstPlay);

    //console.log("before onresize add")
    window.addEventListener('resize', onResizeChange)
    window.addEventListener('orientationchange', onOrientationChange)
    // measure again once the page has settled: in an app's web view (the ChessVis app)
    // the safe areas (the status bar's height) can still be 0 at the first measure,
    // which put the title under the status bar until the next screen
    setTimeout(() => windowSizeChange(), 400)
    setTimeout(() => windowSizeChange(), 1500)
    visualViewport.addEventListener('resize', onVisualViewportChange)

    //console.log("after add event")
    var element = document.getElementById("app")
    //console.log("app element",element)

    element.style.height = "100vh"
    element.style.width = "100vw"

    // set the background for the page

     // https://ionicframework.com/docs/theming/dark-mode
    // get the system value for darkmode
    // Use matchMedia to check the user preference

    // Add or remove the "dark" class on the document body
    const toggleDarkTheme = (shouldAdd) => {

      var darkString = "light"
      // set by the preferences. could be to use the system or force light/dark
      if (shouldAdd) {
        const darkBoardColors = connectionStore.getDarkBoardColors
        if (darkBoardColors != null) {
          if (darkBoardColors == "chessvis" || darkBoardColors == "lichess")
            darkString = darkBoardColors   
          else
            darkString = "dark"
        }
        else
          darkString = "dark"
      }

      document.body.classList.toggle('dark', shouldAdd);
      connectionStore.setDarkMode(darkString )
    };

    //console.log("before dark theme")
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    toggleDarkTheme(prefersDark.matches);

    //console.log("before add change")
    // Listen for changes to the prefers-color-scheme media query
    prefersDark.addEventListener('change', 
                  (mediaQuery) => toggleDarkTheme(mediaQuery.matches));

    //console.log("**** BEFORE initvosk")
    var startOnLandingPage = connectionStore.getStartOnLandingPage
    const runRequestFromLandingPage = connectionStore.getRunRequestFromLandingPage

    // TESTING -- force the start on landing page
    //startOnLandingPage = "yes"
    console.log("start on landing page",startOnLandingPage,runRequestFromLandingPage)

    // if from chessvis, android or ios, the cookie and dummy are passed
    if (urlAction == "landing" || urlAction == "play" || 
            urlAction == "android" || urlAction == "ios" || NATIVE_ACTIONS.includes(urlAction)) {
      const url_c = storage.getItem("url_c")
      const url_d = storage.getItem("url_d")
      if (url_c != null && url_d != null) {
        const c = decodeURIComponent(url_c)
        const d = decodeURIComponent(url_d)
        connectionStore.setUserCookieDummy(c,d)            
      }
      if (urlAction == "play" || urlAction == "android" || urlAction == "ios" || NATIVE_ACTIONS.includes(urlAction))
        startOnLandingPage = "no"
    }
    // an invite link goes straight to the challenge, not the landing page
    if (urlAction == LICHESS_INVITE_ACTION)
      startOnLandingPage = "no"
    // nor for a kids' version asked for in the address, or Fun Screen at any time
    if (lookAsked || openedInKids)
      startOnLandingPage = "no"
    // in the Android app, never the landing page, also after a reload (no ?a= then)
    if (inNativeApp())
      startOnLandingPage = "no"
    // EyeGaze Chess (?a=eyegaze, composables/eyegaze.js): never these landing pages, which
    // have small things to click. It has its own (EyeGazeLandingView), shown below
    if (isEyeGaze())
      startOnLandingPage = "no"
    
    if (nativeSwitchesLanguages() && voiceIsOn())
      await settleNativeLanguage()

    // once a user plays a game, the "startOn..." flag is set to "no"
    // and the user will start within the program
    // if they haven't played before BUT have come here by wanting to play on the landing page,
    //     then "runrequest..." will be yes
    // there are also two URL actions:  play & landing
    if (urlAction == "landing" || (startOnLandingPage == "yes" && runRequestFromLandingPage != "yes")) {
        showState.value = SHOW_NEW_LANDING_PAGE
    }
    else if (!voiceIsOn()) {
      // touch only: no speech model, no microphone, straight in
      if (!IS_CHESSVIS && !openedInKids && tellVoiceMissing()) {      // they want voice, but this browser can't (voicePossible.js)
        let message = translatePhrase("Voice doesn't work in this browser, so you can play by touch.")
        if (IS_APPLE_MOBILE)
          message += "\n\n" + translatePhrase("If Lockdown Mode is on, you can turn it off for this site in Safari.")
        alert(message)
      }
      connectionStore.setRunRequestFromLandingPage("no")
      connectionStore.setAudioCanBeHeard(true)       // (no "enable audio" button on the main menu)
      // a button on the ChessVis landing page asked for a screen (Set Up Dropbox: /datamenu)
      let afterLanding = null
      try { afterLanding = sessionStorage.getItem("afterLanding"); sessionStorage.removeItem("afterLanding") } catch (e) {}
      if (eyeGazeLandingDue())          // EyeGaze Chess, the first time (or ?a=eyegazelanding)
        showState.value = SHOW_EYEGAZE_LANDING
      else
        whereNext(afterLanding == "/datamenu" ? afterLanding : "/main_or_urlaction")
    }
    else if (nativeListens(languageInUse)) {
      // the Android app listens (nativeBridge.js): straight in, as with touch only; the
      // screens' word lists go to the app (newWordList), and what it hears comes back here
      nativeListening = true
      onNativeHeard((text) => handleResult({ result : { text } }))
      connectionStore.setRunRequestFromLandingPage("no")
      connectionStore.setAudioCanBeHeard(false)      // until the main menu's welcome is heard
      if (currentWordlist.value)
        nativeListen(translateEnglishWords(currentWordlist.value, true))
      whereNext("/main_or_urlaction")
    }
    else {
      connectionStore.setRunRequestFromLandingPage("no")
      createAudioContext()
      getAudioPermissions()
      //initVosk()
    }
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', onResizeChange)
    if (wakeLock != null)
      wakeLock.release();
  });

  onUnmounted(() => {
 
  })
  

</script>

<style>

.audio-player {
  background-color: red;
  width: 100px;
  height: 100px;
  display: inline-block;
  /* object-fit: cover; */
}

ion-app {
  --ion-safe-area-top: env(safe-area-inset-top);
}

.middle-area {
  position: absolute;
  overflow-y: scroll;
  top: calc(56px + env(safe-area-inset-top));
  left: var(--left-indent);
  width: var(--content-width);
  height: calc(100vh - 56px - env(safe-area-inset-top) - 50px - 1px);
}

.rotated-text {
  transform: rotate(180deg);
  transform-box: fill-box;
  transform-origin: center;
}

</style>
