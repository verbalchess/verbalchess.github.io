import { useConnectionStore } from '../stores/connectionStore';
import axios from "axios";

// What is left of the server calls. Verbal Chess keeps everything on the device; the
// version that used the server ("Classic") came out in 4.2.0.
//
// useGetData() serves two screens only: PasswordResetView and EmailVerifiedView. The old
// phone apps send emails whose links open them at www.verbalchess.fun, which still has
// /redirect.php. When the old apps are wound down, those two screens and useGetData() go.
//
// The other calls to a server don't come through here: the old players' data
// (chessvisImport.js), the recorded voices (App.vue requestMp3) and the two reports
// (usagePing.js, importPing.js). The rest of this file is for Lichess.

export function useGetData(programName, fieldData, processJsonResponse) {

  const connectionStore = useConnectionStore()  
  const useVerbalWebsite = connectionStore.getUseVerbalWebsite

  const URL = "/redirect.php"

  //console.log("getdata URL",URL)

  // convert the POST data from the calling program into a JSON object.
  // then add the "builtins" - cookie, dummy, calltype and platform (cook = 4) which is the "web"

  var postData = JSON.parse(JSON.stringify(fieldData))

  const cookie = connectionStore.getCookie
  const dummy = connectionStore.getDummy

  /*
  if (import.meta.env.MODE !== 'production') {
    console.log("############### COOKIE IS HARDCODED")
    cookie = "$2y$10$foyP6pBVtKcn/3aFiEQJneJdqveHulH3Xqzocxyh0dwmT85OE7456"
    dummy = 0
  }
  */

  if (useVerbalWebsite)
    postData.actual_program = programName
  postData.cookie = cookie
  postData.dummyUser = dummy
  postData.calltype = "2"
  postData.cook = "7"           // 1=old web, 2=ios, 3=android, 4=new web

  //console.log("**** postdata for program ",programName,postData)

  var controller = null
  var optionAxios = {
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
    }
  }

  if (postData.hasOwnProperty('enableAbort')) {
    //console.log("enable abort")
    controller = new AbortController()
    optionAxios.signal = controller.signal
  }

  axios.post(URL,postData,optionAxios)
    .then(
      response => {

        // this shows the JSON coming back from the server
        //console.log(response)

        //console.log("**** after response data.  cookie ",cookie)

        // check the cookie before going back to the calling routine
        if (cookie == "") {
          //console.log("in new cookie")
          const jsonCookie = response.data.hasOwnProperty("cookie") ? response.data['cookie'] : null
          const jsonDummy = response.data.hasOwnProperty("dummy") ? response.data['dummy'] : null
          //console.log("before if", jsonCookie, jsonDummy)
          if (jsonCookie != null && jsonDummy != null) {
            connectionStore.setUserCookieDummy(jsonCookie,jsonDummy)            
          }
        }
        //console.log("In Getdata good data")
        if (processJsonResponse != null)
          processJsonResponse(response.data);
      }
    )
    .catch(error => {
      const errorJson = { "error" : error , "programRun" : programName}
      //console.log("In Getdata error -> ",errorJson)
      if (processJsonResponse != null)
        processJsonResponse(errorJson);
    })
  //console.log("****** END OF GETDATA", controller)
  return (controller)
}

export function doAxiosAbort(controller) {
  if (controller != null) {
    //console.log("AXIOS ABORT")
    controller.abort()
  }
}

// Lichess refuses a token that has expired (about a year after connecting) or
// that the user revoked on Lichess with 401 Unauthorized. Then the token is
// forgotten on this device and the error says to connect again, instead of
// asking the user to report it.
export const LICHESS_CONNECTION_ENDED =
  "Your Lichess connection has ended (it expired, or was removed on Lichess). Please connect again: Lichess menu, Connect."

export function lichessErrorJson(error, lichessURL, accessToken) {
  if (error?.response?.status == 401 && accessToken != null) {
    useConnectionStore().setLichessAccessToken("")
    return { "error" : LICHESS_CONNECTION_ENDED, "programRun" : lichessURL, "lichessConnectionEnded" : true }
  }
  //console.log("In getLichess error -> ",error)
  return { "error" : error , "programRun" : lichessURL}
}

export function getLichessData(lichessURL, accessToken,fieldData, processJsonResponse) {


  //console.log("**** access token",accessToken)

  var optionAxios = {
    headers: {
        'Accept' : 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded'
    }
  }

  // some calls like to see if the token is valid don't need a Bearer Token
  
  if (accessToken != null)
    optionAxios.headers.Authorization = "Bearer " + accessToken

  // if fieldData is set to null then do a "GET"

  if (fieldData == null) {
    //console.log("######## GET call")
    axios.get(lichessURL,optionAxios)
    .then(
      response => {

        // this shows the JSON coming back from the server
        //console.log("JSON back from Lichess",response)
        processJsonResponse(response.data);
      }
    )
    .catch(error => {
      processJsonResponse(lichessErrorJson(error, lichessURL, accessToken));
    })
  }
  else {
    // convert the POST data from the calling program into a JSON object.
    var postData = JSON.parse(JSON.stringify(fieldData))

    //console.log("**** postdata ",postData)

    axios.post(lichessURL,postData,optionAxios)
      .then(
        response => {

          // this shows the JSON coming back from the server
          //console.log("JSON back from Lichess",response)
          processJsonResponse(response.data);
        }
      )
      .catch(error => {
        processJsonResponse(lichessErrorJson(error, lichessURL, accessToken));
      })
  }
}

export function getURLContents(URL, processHtmlResponse) {
    axios.get(URL)
    .then(
      response => {
        processHtmlResponse(response.data);
      }
    )
    .catch(error => {
      console.log("In getURL error -> ",error)
    })
}

export function generateErrorAlertText(json) {
  if (json['lichessConnectionEnded'] == true)
    return json['error']               // not a bug to report

  const text = "ERROR while running -> " + json['programRun'] + "\n\n" + json['error']
                  + "\n\n" + "*** PLEASE send this message to henry@chessvis.com"

  return (text)
}

export function Utf8ArrayToStr(array) {
    var out, i, len, c;
    var char2, char3;

    out = "";
    len = array.length;
    i = 0;
    while(i < len) {
    c = array[i++];
    switch(c >> 4)
    { 
      case 0: case 1: case 2: case 3: case 4: case 5: case 6: case 7:
        // 0xxxxxxx
        out += String.fromCharCode(c);
        break;
      case 12: case 13:
        // 110x xxxx   10xx xxxx
        char2 = array[i++];
        out += String.fromCharCode(((c & 0x1F) << 6) | (char2 & 0x3F));
        break;
      case 14:
        // 1110 xxxx  10xx xxxx  10xx xxxx
        char2 = array[i++];
        char3 = array[i++];
        out += String.fromCharCode(((c & 0x0F) << 12) |
                       ((char2 & 0x3F) << 6) |
                       ((char3 & 0x3F) << 0));
        break;
      }
    }
    return out;
  }