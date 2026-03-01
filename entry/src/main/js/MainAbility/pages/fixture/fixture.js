import { PHONE_APP_FINGERPRINT, PHONE_APP_PACKAGE_NAME } from '../../constants/constants.js'
import { P2pClient, Message, Builder } from '../../wearenginesdk/wearengine.js'
import file from '@system.file';
import router from '../../common/js/router.js';

let p2pClient = new P2pClient();

export default {
    data: {
        leagueName: '',
        country: '',
        fixtures: [],
        infoMessage: '',
        parsed: ''
    },

    onInit() {
        p2pClient.setPeerPkgName(PHONE_APP_PACKAGE_NAME);
        p2pClient.setPeerFingerPrint(PHONE_APP_FINGERPRINT);
        this.registerMessage();
    },

    registerMessage() {
        let that = this;

        p2pClient.registerReceiver({
            onSuccess() {
                console.info('[P2P] Receiver registered');
                that.sendPageRequest();
            },
            onFailure() {
                console.error('[P2P] Receiver failed');
            },
            onReceiveMessage(data) {
                console.info('[P2P] Data received');

                if (data && typeof data === 'object' && data.isFileType) {
                    console.info(`[P2P] File received: ${data.name}`);

                    setTimeout(() => {
                        const uri = that.normalizeReceivedUri(data.name);
                        console.info(`[P2P] Reading from URI: ${uri}`);

                        file.readText({
                            uri: uri,
                            success(res) {
                                console.info(`[P2P] File read success, length: ${res.text.length}`);
                                that.parseFixtureData(res.text);
                            },
                            fail(err) {
                                console.error(`[P2P] File read failed: ${JSON.stringify(err)}`);
                                that.infoMessage = 'File read error';
                            }
                        });
                    }, 500);
                } else {
                    let jsonStr = typeof data === 'string' ? data : JSON.stringify(data);
                    that.parseFixtureData(jsonStr);
                }
            }
        });
    },

    normalizeReceivedUri(nameOrUri) {
    if (!nameOrUri) {
        return '';
    }
    if (nameOrUri.startsWith('internal://')) {
        return nameOrUri;
    }
    const cleaned = nameOrUri.startsWith('/') ? nameOrUri.slice(1) : nameOrUri;
    return `internal://app/${cleaned}`;
    },

    sendPageRequest() {
        let builder = new Builder();
        builder.setDescription(JSON.stringify({
            type: "PAGE_OPEN",
            page: "FIXTURE"
        }));

        let message = new Message();
        message.builder = builder;

        p2pClient.send(message, {
            onSuccess() {
                console.info("Page request sent");
            },
            onFailure() {
                console.error("Page request failed");
            }
        });
    },
    parseFixtureData(jsonStr) {
        try {
            let parsed = JSON.parse(jsonStr);

            this.fixtures = [];
            for (let i = 0; i < parsed.length; i++) {
                let item = parsed[i];

                let status = item.fixture.status.short;
                let elapsed = item.fixture.status.elapsed;
                let date = item.fixture.date;

                let displayTime = "";

                if (status === "NS") {
                    let timePart = date.split("T")[1];
                    displayTime = timePart.substring(0, 5);

                } else if (status === "FT") {
                    displayTime = "MS";

                } else if (status === "1H" || status === "2H" || status === "HT" || status === "ET") {
                    if (status === "HT") {
                        displayTime = "HT";
                    } else if (elapsed !== null) {
                        displayTime = `${elapsed}'`;
                    } else {
                        displayTime = status;
                    }

                } else {
                    displayTime = status;
                }

                let home = item.teams.home.name;
                let away = item.teams.away.name;

                let homeShort = "";
                let awayShort = "";
                for (let j = 0; j < 3 && j < home.length; j++) {
                    homeShort = homeShort + home.charAt(j);
                }
                for (let j = 0; j < 3 && j < away.length; j++) {
                    awayShort = awayShort + away.charAt(j);
                }

                let homeG = item.goals.home;
                let awayG = item.goals.away;

                let scoreDisplay = "VS";
                if (homeG !== null && awayG !== null) {
                    scoreDisplay = `${homeG} : ${awayG}`;
                }

                this.fixtures.push({
                    displayTime: displayTime,
                    homeTeam: homeShort.toUpperCase(),
                    awayTeam: awayShort.toUpperCase(),
                    scoreDisplay: scoreDisplay
                });
            }

            this.leagueName = parsed[0].league.name;
        } catch (e) {
            console.error(`ERROR: ${e.message}`);
        }
    },

    formatTime(dateStr) {
        let timePart = dateStr.split("T")[1];
        return timePart.substring(0, 5);
    },
    isLiveMatch(status) {
        return status === "1H" || status === "HT" || status === "2H" || status === "ET" || status === "P";
    },

    formatDate(dateStr) {
        const parts = dateStr.split('T')[0].split('-');
        return `${parts[2]} / ${parts[1]}`;
    },

    getScoreDisplay(fixture) {
        if (fixture.status === 'NS'){
             return '- : -';
        }
        return `${fixture.homeGoals} : ${fixture.awayGoals}`;
    },

    goBack(event) {
        if (event.direction === 'right') {
            router.go('pages/index/index');
        }
    }
}