# encoding: utf-8
# frozen_string_literal: true

# Windows-only Jekyll workaround.
#
# On Windows, Jekyll expands "/projects/" against the current drive root.
# If that root has a directory named "Projects" (e.g. D:/Projects), the
# generated folder keeps the capital P. The site URLs use lowercase
# "/projects/", so Linux/GitHub Pages builds are correct while a Windows
# build would produce "_site/Projects". Rename that generated folder to
# lowercase after write so local builds match the deployed URLs.

require "fileutils"

Jekyll::Hooks.register :site, :post_write do |site|
  next unless Gem.win_platform?

  dest = site.dest
  upper = File.join(dest, "Projects")
  lower = File.join(dest, "projects")
  next unless File.directory?(upper)

  tmp = File.join(dest, ".projects-case-tmp")
  FileUtils.rm_rf(tmp)
  FileUtils.mv(upper, tmp)
  FileUtils.mv(tmp, lower)
end
