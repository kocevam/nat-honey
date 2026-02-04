module.exports = function (grunt) {
  require('load-grunt-tasks')(grunt);

  const PathConfig = require('./grunt-settings.js');
  const sass = require('sass');

  grunt.initConfig({
    pkg: grunt.file.readJSON('package.json'),
    config: PathConfig,

    clean: {
      options: { force: true },
      temp: {
        src: [
          "<%= config.cssDir %>**/*.map",
          "<%= config.cssMainFileDir %>**/*.map",
          "./jpgtmp.jpg"
        ]
      }
    },

    watch: {
      options: { debounceDelay: 1, spawn: false },
      images: {
        files: ['<%= config.imgSourceDir %>**/*.*'],
        tasks: ['newer:copy:images', 'bsReload:all']
      },
      css: {
        files: ['<%= config.sassDir %>**/*.scss'],
        tasks: ['sass:dev', 'cmq:dev', 'autoprefixer:dev', 'cssmin:dev', 'bsReload:css']
      },
      js: {
        files: ['<%= config.jsSourceDir %>**/*.js'],
        tasks: ['uglify', 'bsReload:all']
      }
    },

    browserSync: {
      dev: {
        bsFiles: {
          src: ['*.php','*/**.php', '*/**.css', '*/**.scss','*/**.js']
        },
        options: {
          proxy: '<%= config.proxy %>',
          host: '<%= config.host %>',
          open: 'external',
          watchTask: true,
          background: true
        }
      }
    },

    bsReload: {
      css: { reload: '<%= config.cssMainFileDir %><%= config.cssMainFileName %>.min.css' },
      all: { reload: true }
    },

    copy: {
      images: {
        expand: true,
        cwd: '<%= config.imgSourceDir %>',
        src: '**',
        dest: '<%= config.imgDir %>',
        filter: 'isFile'
      },
      css: {
        expand: true,
        cwd: '<%= config.externalCssDir %>',
        src: '*',
        dest: '<%= config.cssMainFileDir %>',
        filter: 'isFile'
      }
    },

    image: {
      dynamic: {
        files: [{
          expand: true,
          cwd: '<%= config.imgDir %>',
          src: ['**/*.{png,jpg,jpeg,gif,svg}'],
          dest: '<%= config.imgDir %>'
        }]
      }
    },

    sass: {
      options: {
        api: "modern-compiler",
        implementation: sass,
        sourceMap: true,
        silenceDeprecations: ['legacy-js-api']
      },
      dev: {
        files: {
          '<%= config.cssDir %><%= config.cssMainFileName %>.css':
            '<%= config.sassDir %><%= config.sassFileName %>.scss',

          '<%= config.cssMainFileDir %><%= config.cssMainFileName %>.css':
            '<%= config.sassDir %><%= config.sassFileName %>.scss'
        }
      },
      dist: {
        options: { sourceMap: false, style: 'nested' },
        files: {
          '<%= config.cssDir %><%= config.cssMainFileName %>.css':
            '<%= config.sassDir %><%= config.sassFileName %>.scss',

          '<%= config.cssMainFileDir %><%= config.cssMainFileName %>.css':
            '<%= config.sassDir %><%= config.sassFileName %>.scss'
        }
      }
    },

    cmq: {
      options: { log: false, expand: true },
      dev: {
        files: {
          '<%= config.cssDir %><%= config.cssMainFileName %>.css':
            '<%= config.cssDir %><%= config.cssMainFileName %>.css',

          '<%= config.cssMainFileDir %><%= config.cssMainFileName %>.css':
            '<%= config.cssDir %><%= config.cssMainFileName %>.css'
        }
      },
      dist: {
        files: {
          '<%= config.cssDir %><%= config.cssMainFileName %>.css':
            '<%= config.cssDir %><%= config.cssMainFileName %>.css'
        }
      }
    },

    autoprefixer: {
      dev: {
        src: [
          '<%= config.cssDir %><%= config.cssMainFileName %>.css',
          '<%= config.cssMainFileDir %><%= config.cssMainFileName %>*.css'
        ]
      },
      dist: {
        src: ['<%= config.cssMainFileDir %><%= config.cssMainFileName %>.css']
      }
    },

    purgecss: {
      target: {
        options: {
          content: ['**/*.php', '**/*.js'],
          whitelist: ['aos', 'fancybox', 'swiper', 'parsley'],
          whitelistPatterns: [/^aos/, /^fancybox/, /^swiper/, /^parsley/, /^offset-/]
        },
        files: {
          '<%= config.cssMainFileDir %>main.css': ['<%= config.cssDir %>main.css']
        }
      }
    },

    cssmin: {
      options: { expand: true },
      dev: {
        files: {
          '<%= config.cssDir %>main.min.css': '<%= config.cssMainFileDir %>main.css',
          '<%= config.cssMainFileDir %>main.min.css': '<%= config.cssMainFileDir %>main.css'
        }
      },
      dist: {
        files: {
          '<%= config.cssMainFileDir %>main.min.css': '<%= config.cssMainFileDir %>main.css'
        }
      }
    },

    uglify: {
      files: {
        src: '<%= config.jsSourceDir %>*.js',
        dest: '<%= config.jsDir %>',
        expand: true,
        flatten: true,
        ext: '.min.js'
      }
    }
  });

  grunt.registerTask('css-dev', ['sass:dev', 'cmq:dev', 'autoprefixer:dev', 'cssmin:dev']);
  grunt.registerTask('cssbeauty', ['sass:dist', 'cmq:dist', 'autoprefixer:dist', 'purgecss', 'cssmin:dist']);
  grunt.registerTask('imgmin', ['copy:images', 'image']);

  grunt.registerTask('build', ['css-dev', 'uglify', 'imgmin', 'copy:css']);
  grunt.registerTask('default', ['browserSync', 'watch']);
  grunt.registerTask('dist', ['clean:temp', 'imgmin', 'cssbeauty', 'uglify', 'copy:css']);
};
