const { Eureka } = require("eureka-js-client");

const eureka = new Eureka({
    instance: {
        app: "TRACKING-SERVICE",
        hostName: "localhost",
        ipAddr: "127.0.0.1",
        port: {
            "$": 3003,
            "@enabled": "true"
        },
        vipAddress: "TRACKING-SERVICE",
        dataCenterInfo: {
            "@class": "com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo",
            name: "MyOwn"
        }
    },

    eureka: {
        host: "localhost",
        port: 8761,
        servicePath: "/eureka/apps/"
    }
});

eureka.start((error) => {
    if (error) {
        console.log("Eureka registration failed:", error);
    } else {
        console.log("TRACKING-SERVICE registered with Eureka");
    }
});