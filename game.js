class DominoGame {
    constructor() {
        this.level = 0;
        this.devices = {};
        this.sensors = {
            temperature: 15,
            humidity: 30,
            light: 0,
            noise: 0,
            co2: 800,
            pm25: 50
        };
        this.state = {
            windowsOpen: true,
            tabletCharged: false,
            harmonicsPlayed: false,
            movementPathLearned: false,
            symphonyCompleted: false,
            sensorsAligned: false,
            escapeTriggered: false,
            hiddenEnding: false
        };
        this.init();
    }

    init() {
        this.initializeDevices();
        this.initializeControls();
        this.updateDisplay();
    }

    initializeDevices() {
        this.devices = {
            nightlight: { name: '智能夜灯', status: '关闭', active: false, value: 0 },
            peephole: { name: '智能猫眼', status: '关闭', active: false },
            security: { name: '安防系统', status: '待机', active: false },
            weightscale: { name: '智能体重秤', status: '关闭', active: false, hasWeight: false },
            thermostat: { name: '智能恒温器', status: '关闭', active: false },
            window: { name: '窗户传感器', status: '开启', active: true, isOpen: true },
            'speaker-living': { name: '客厅音箱', status: '100Hz', active: false, frequency: 100 },
            'speaker-study': { name: '书房音箱', status: '1000Hz', active: false, frequency: 1000 },
            'speaker-bedroom': { name: '卧室音箱', status: '10000Hz', active: false, frequency: 10000 },
            robot: { name: '扫地机器人', status: '停止', active: false },
            tv: { name: '智能电视', status: '关闭', active: false },
            tablet: { name: '智能中控平板', status: '电量低', active: false, battery: 10 },
            'drawer-lock': { name: '抽屉智能锁', status: '锁定', active: false, locked: true },
            vase: { name: '花瓶（带振动传感器）', status: '静止', active: false, vibrating: false },
            curtain: { name: '智能窗帘', status: '全闭', active: false, position: 0 },
            desk: { name: '升降桌', status: '最低', active: false, height: 0 },
            dryer: { name: '智能晾衣架', status: '最高', active: false, height: 100 },
            fan: { name: '智能排风扇', status: '关闭', active: false },
            fishbowl: { name: '鱼缸造浪泵', status: '关闭', active: false }
        };

        document.querySelectorAll('.device').forEach(device => {
            device.addEventListener('click', () => this.handleDeviceClick(device.dataset.device));
        });
    }

    initializeControls() {
        const manualSwitch = document.getElementById('btn-switch');
        if (manualSwitch) {
            manualSwitch.addEventListener('click', () => this.handleManualSwitch());
        }

        const closeWindowsBtn = document.getElementById('btn-close-windows');
        if (closeWindowsBtn) {
            closeWindowsBtn.addEventListener('click', () => this.closeWindows());
        }

        const symphonyBtn = document.getElementById('btn-symphony');
        if (symphonyBtn) {
            symphonyBtn.addEventListener('click', () => this.triggerSymphony());
        }

        const balletBtn = document.getElementById('btn-ballet');
        if (balletBtn) {
            balletBtn.addEventListener('click', () => this.triggerMechanicalBallet());
        }

        const balanceBtn = document.getElementById('btn-balance');
        if (balanceBtn) {
            balanceBtn.addEventListener('click', () => this.balanceEnvironment());
        }

        const speakerLiving = document.getElementById('slider-speaker-living');
        const speakerStudy = document.getElementById('slider-speaker-study');
        const speakerBedroom = document.getElementById('slider-speaker-bedroom');

        if (speakerLiving) {
            speakerLiving.addEventListener('input', (e) => this.updateSpeakerFrequency('speaker-living', e.target.value));
        }
        if (speakerStudy) {
            speakerStudy.addEventListener('input', (e) => this.updateSpeakerFrequency('speaker-study', e.target.value));
        }
        if (speakerBedroom) {
            speakerBedroom.addEventListener('input', (e) => this.updateSpeakerFrequency('speaker-bedroom', e.target.value));
        }

        const voiceBtn = document.getElementById('btn-voice');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => this.handleVoiceCommand());
        }
    }

    handleDeviceClick(deviceId) {
        if (deviceId === 'weightscale') {
            this.activateDevice('weightscale');
            this.devices.weightscale.hasWeight = true;
            this.devices.weightscale.status = '检测到重量';
            this.log('你站在了体重秤上', 'weightscale');
            this.checkLevel1Progress();
        } else if (deviceId === 'vase') {
            this.handleVaseInteraction();
        }
    }

    handleManualSwitch() {
        this.log('你按下了手动机械开关', 'nightlight');
        this.activateDevice('nightlight');
        this.devices.nightlight.value = 5;
        this.devices.nightlight.status = '5%亮度';
        this.sensors.light = 50;
        
        setTimeout(() => {
            this.log('夜灯的光线传感器检测到异常', 'peephole');
            this.activateDevice('peephole');
            this.devices.peephole.status = '红外模式激活';
            
            setTimeout(() => {
                this.log('猫眼将生物检测信号发送给安防系统', 'security');
                this.activateDevice('security');
                this.devices.security.status = '要求验证';
                this.showHint('需要第二验证 - 站到体重秤上');
            }, 1500);
        }, 1000);
    }

    activateDevice(deviceId) {
        if (this.devices[deviceId]) {
            this.devices[deviceId].active = true;
            const element = document.getElementById(`device-${deviceId}`);
            if (element) {
                element.classList.add('active');
            }
            this.updateDisplay();
        }
    }

    updateSpeakerFrequency(speakerId, frequency) {
        if (this.devices[speakerId]) {
            this.devices[speakerId].frequency = parseInt(frequency);
            this.devices[speakerId].status = `${frequency}Hz`;
            this.updateDisplay();
            this.checkHarmonics();
        }
    }

    checkHarmonics() {
        const livingFreq = this.devices['speaker-living'].frequency;
        const studyFreq = this.devices['speaker-study'].frequency;
        const bedroomFreq = this.devices['speaker-bedroom'].frequency;

        if (livingFreq === 440 && studyFreq === 440 && bedroomFreq === 440) {
            if (!this.state.harmonicsPlayed) {
                this.state.harmonicsPlayed = true;
                this.log('三个音箱同时播放440Hz，产生共振谐波！', 'vase');
                
                setTimeout(() => {
                    this.log('花瓶开始轻微震动，底座亮起', 'vase');
                    this.activateDevice('vase');
                    this.devices.vase.status = '显示摩尔斯电码：OPEN';
                    this.devices.vase.vibrating = true;
                    this.showHint('说出 "Open" 来解锁抽屉');
                    document.getElementById('voice-input').style.display = 'block';
                }, 2000);
            }
        }
    }

    handleVoiceCommand() {
        const input = document.getElementById('voice-text');
        const command = input.value.toLowerCase().trim();

        if (command === 'open' && this.state.harmonicsPlayed) {
            this.log('语音助手：正在解锁...', 'drawer-lock');
            
            setTimeout(() => {
                this.devices['drawer-lock'].locked = false;
                this.devices['drawer-lock'].status = '已解锁';
                this.activateDevice('drawer-lock');
                this.log('抽屉打开，获得无线充电板！', 'tablet');
                this.chargeTablet();
            }, 1000);
        } else if (command === '向左转' || command === '向右转' || command === '向左转' || command === '向右转') {
            this.log('设备响应语音命令', 'tv');
        }

        input.value = '';
    }

    chargeTablet() {
        setTimeout(() => {
            this.state.tabletCharged = true;
            this.devices.tablet.status = '已充电';
            this.activateDevice('tablet');
            this.log('平板充电完成，显示全屋设备控制界面', 'tablet');
            document.getElementById('speaker-controls').style.display = 'block';
            this.showHint('调节三个音箱到440Hz');
        }, 2000);
    }

    handleVaseInteraction() {
        if (this.devices.vase.vibrating) {
            this.log('花瓶显示摩尔斯电码：OPEN', 'vase');
        }
    }

    checkLevel1Progress() {
        if (this.devices.weightscale.hasWeight && this.devices.security.active) {
            this.log('体重秤检测到人体温度', 'thermostat');
            
            setTimeout(() => {
                this.log('恒温器建议升温，但拒绝：窗户开启', 'thermostat');
                this.activateDevice('thermostat');
                this.devices.thermostat.status = '拒绝启动';
                this.showHint('需要关闭所有窗户');
                document.getElementById('window-control').style.display = 'block';
            }, 1000);
        }
    }

    closeWindows() {
        if (this.state.windowsOpen) {
            this.state.windowsOpen = false;
            this.devices.window.isOpen = false;
            this.devices.window.status = '关闭';
            this.log('窗户传感器检测到关闭状态', 'window');
            
            setTimeout(() => {
                this.log('恒温器启动，升温至22℃', 'thermostat');
                this.devices.thermostat.status = '运行中';
                this.sensors.temperature = 22;
                
                setTimeout(() => {
                    this.log('室温上升触发热成像摄像头', 'all');
                    this.log('所有房间智能灯按路径依次亮起', 'all');
                    this.sensors.light = 300;
                    this.level = 1;
                    this.log('第一层完成！解锁第二层设备权限', 'all');
                    this.showHint('第二层：声之共振 - 需要让音箱产生共振');
                    this.updateLevelIndicator();
                    this.activateSecondLevel();
                }, 2000);
            }, 1500);
        }
    }

    activateSecondLevel() {
        document.querySelectorAll('.room').forEach(room => {
            room.style.borderColor = '#00d4ff';
        });
        document.getElementById('symphony-control').style.display = 'block';
    }

    triggerSymphony() {
        if (this.state.tabletCharged && !this.state.symphonyCompleted) {
            this.log('开始设备交响乐链...', 'all');
            
            setTimeout(() => {
                this.log('掌声触发 → 智能音箱启动扫地机器人', 'robot');
                this.activateDevice('robot');
                this.devices.robot.status = '运行中';
                this.sensors.noise = 50;
                
                setTimeout(() => {
                    this.log('扫地机器人撞到风铃 → 风铃声启动智能钢琴', 'all');
                    this.sensors.noise = 60;
                    
                    setTimeout(() => {
                        this.log('钢琴声达到70分贝 → 触发智能排风扇', 'fan');
                        this.activateDevice('fan');
                        this.devices.fan.status = '运行中';
                        this.sensors.noise = 70;
                        
                        setTimeout(() => {
                            this.log('排风扇气流触发投影仪 → 瀑布声触发鱼缸造浪泵', 'fishbowl');
                            this.activateDevice('fishbowl');
                            this.devices.fishbowl.status = '运行中';
                            this.sensors.noise = 75;
                            
                            setTimeout(() => {
                                this.state.symphonyCompleted = true;
                                this.log('交响乐完成！全屋音频系统激活', 'all');
                                this.level = 2;
                                this.showHint('第三层：运动之舞 - 空间解谜');
                                this.updateLevelIndicator();
                                this.activateThirdLevel();
                            }, 2000);
                        }, 2000);
                    }, 2000);
                }, 2000);
            }, 1000);
        }
    }

    activateThirdLevel() {
        document.querySelectorAll('.room').forEach(room => {
            room.style.borderColor = '#00ff88';
        });
        document.getElementById('ballet-control').style.display = 'block';
    }

    triggerMechanicalBallet() {
        if (this.level >= 2 && !this.state.movementPathLearned) {
            this.log('开始机械芭蕾...', 'curtain');
            this.activateDevice('curtain');
            this.devices.curtain.status = '半开';
            this.devices.curtain.position = 50;
            
            setTimeout(() => {
                this.log('窗帘触发光线变化', 'desk');
                this.activateDevice('desk');
                this.devices.desk.status = '上升中';
                this.devices.desk.height = 50;
                
                setTimeout(() => {
                    this.log('升降桌触发天花板传感器', 'dryer');
                    this.activateDevice('dryer');
                    this.devices.dryer.status = '下降中';
                    this.devices.dryer.height = 50;
                    
                    setTimeout(() => {
                        this.log('晾衣架触发重量传感器', 'robot');
                        this.devices.robot.status = '移动中';
                        this.state.movementPathLearned = true;
                        
                        setTimeout(() => {
                            this.log('四个设备构成矩形对角线完成！', 'all');
                            this.level = 3;
                            this.showHint('第四层：环境交响曲 - 创造完美环境');
                            this.updateLevelIndicator();
                            this.activateFourthLevel();
                        }, 2000);
                    }, 2000);
                }, 2000);
            }, 2000);
        }
    }

    activateFourthLevel() {
        document.querySelectorAll('.room').forEach(room => {
            room.style.borderColor = '#ffaa00';
        });
        this.log('隐藏空间出现：环境平衡控制台', 'all');
        this.showHint('需要同时满足10个环境传感器的舒适阈值');
        document.getElementById('environment-control').style.display = 'block';
    }

    balanceEnvironment() {
        this.log('开始环境平衡...', 'all');
        
        setTimeout(() => {
            this.sensors.temperature = 22.5;
            this.sensors.humidity = 45;
            this.sensors.co2 = 450;
            this.sensors.pm25 = 10;
            this.sensors.light = 300;
            this.sensors.noise = 40;
            this.log('环境参数正在调整...', 'all');
            
            setTimeout(() => {
                this.state.sensorsAligned = true;
                this.log('所有传感器就绪！', 'all');
                this.triggerFinalChain();
            }, 3000);
        }, 1000);
    }

    triggerFinalChain() {
        this.log('最终连锁反应启动...', 'all');
        this.showHint('按住门把手阻止大门打开可获得隐藏结局');
        
        setTimeout(() => {
            this.log('所有智能灯开始呼吸闪烁', 'all');
            
            setTimeout(() => {
                this.log('所有音箱播放上升音阶', 'all');
                
                setTimeout(() => {
                    this.log('所有屏幕显示倒计时：10...9...8...', 'all');
                    
                    setTimeout(() => {
                        this.log('倒计时归零！', 'all');
                        this.log('窗帘全部打开', 'curtain');
                        this.log('空调切换到新风模式', 'thermostat');
                        this.log('主大门缓缓打开', 'all');
                        
                        this.state.escapeTriggered = true;
                        this.showHint('游戏完成！按住门把手可获得隐藏结局');
                        
                        const doorHandle = document.createElement('button');
                        doorHandle.id = 'door-handle';
                        doorHandle.textContent = '按住门把手';
                        doorHandle.style.cssText = 'position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%); padding: 20px 40px; font-size: 1.2em; background: #ff4444; color: white; border: none; border-radius: 10px; cursor: pointer; z-index: 1000;';
                        document.body.appendChild(doorHandle);
                        
                        let holdTimer;
                        doorHandle.addEventListener('mousedown', () => {
                            holdTimer = setTimeout(() => {
                                this.triggerHiddenEnding();
                            }, 3000);
                        });
                        
                        doorHandle.addEventListener('mouseup', () => {
                            clearTimeout(holdTimer);
                        });
                        
                        doorHandle.addEventListener('mouseleave', () => {
                            clearTimeout(holdTimer);
                        });
                    }, 3000);
                }, 3000);
            }, 2000);
        }, 2000);
    }

    triggerHiddenEnding() {
        if (!this.state.hiddenEnding) {
            this.state.hiddenEnding = true;
            this.log('系统检测到拒绝离开...', 'all');
            
            setTimeout(() => {
                this.log('大门重新关闭，窗帘闭合一半', 'all');
                
                setTimeout(() => {
                    this.log('灯光调暗，播放平静音乐', 'all');
                    this.sensors.temperature = 24;
                    this.sensors.light = 150;
                    
                    setTimeout(() => {
                        this.log('投影显示：', 'all');
                        this.log('"你已掌握连接的艺术。这屋子现在是你的了。"', 'all');
                        this.level = 4;
                        this.updateLevelIndicator();
                        this.showHint('隐藏结局获得！你获得了这栋房子的永久控制权');
                        this.updateProgress();
                        
                        document.getElementById('door-handle').remove();
                    }, 2000);
                }, 2000);
            }, 2000);
        }
    }

    updateDisplay() {
        document.querySelectorAll('.device').forEach(element => {
            const deviceId = element.dataset.device;
            if (this.devices[deviceId]) {
                const statusElement = element.querySelector('.device-status');
                if (statusElement) {
                    statusElement.textContent = this.devices[deviceId].status;
                }
            }
        });

        document.getElementById('sensor-temperature').querySelector('.sensor-value').textContent = `${this.sensors.temperature}℃`;
        document.getElementById('sensor-humidity').querySelector('.sensor-value').textContent = `${this.sensors.humidity}%`;
        document.getElementById('sensor-light').querySelector('.sensor-value').textContent = `${this.sensors.light}lux`;
        document.getElementById('sensor-noise').querySelector('.sensor-value').textContent = `${this.sensors.noise}dB`;
    }

    updateLevelIndicator() {
        document.getElementById('current-level').textContent = `第${this.level + 1}层`;
        this.updateProgress();
    }

    updateProgress() {
        const progress = (this.level + 1) * 20;
        document.getElementById('progress-fill').style.width = `${progress}%`;
    }

    log(message, deviceId = 'all') {
        const logContent = document.getElementById('log-content');
        const logEntry = document.createElement('p');
        logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        logEntry.classList.add('log-entry');
        
        if (deviceId !== 'all' && this.devices[deviceId]) {
            logEntry.classList.add(deviceId);
        }
        
        logContent.insertBefore(logEntry, logContent.firstChild);
        logContent.scrollTop = 0;
    }

    showHint(message) {
        document.getElementById('hint-box').querySelector('p').textContent = `提示：${message}`;
    }
}

const game = new DominoGame();
